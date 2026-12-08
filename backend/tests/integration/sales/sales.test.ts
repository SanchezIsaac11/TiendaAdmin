import { beforeAll, describe, expect, it } from "vitest";
import type { Express } from "express";
import request, { type Agent } from "supertest";
import type { CreateSaleDto, SaleDto } from "../../../src/dtos/index.ts";
import { createAuthenticatedAgent } from "../../helpers/authSession.ts";
import { createTestApp } from "../../helpers/testApp.ts";
import { getTestDb } from "../../helpers/testDb.ts";
import { assertTestEnv } from "../../helpers/testEnv.ts";

describe("Sales API integration", () => {
    let app: Express;
    let agent: Agent;
    let cashierId: number;
    let seq = 0;

    const buildSale = (): CreateSaleDto => ({
        folio: `TEST-${Date.now()}-${++seq}`,
        total: 125.5,
        cashier_id: cashierId,
    });

    const createSaleRecord = async (payload: CreateSaleDto): Promise<SaleDto> => {
        const { data, error } = await getTestDb().from("sale").insert(payload).select().single();
        if (error || !data) throw new Error(error?.message ?? "Failed to create sale");
        return data as SaleDto;
    };

    beforeAll(async () => {
        const testEnv = assertTestEnv();
        app = createTestApp();
        agent = await createAuthenticatedAgent(app, {
            name: testEnv.testUserName,
            password: testEnv.testUserPassword,
        });
        const me = await agent.get("/api/auth/me");
        cashierId = me.body.id;
    });

    it("GET /api/sales returns all sales", async () => {
        const sale = await createSaleRecord(buildSale());
        const res = await agent.get("/api/sales");

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect((res.body as SaleDto[]).find((s) => s.id === sale.id)).toMatchObject({
            id: sale.id,
            folio: sale.folio,
            total: sale.total,
            cashier_id: sale.cashier_id,
        });
    });

    it("POST /api/sales creates a new sale", async () => {
        const payload = buildSale();
        const res = await agent.post("/api/sales").send(payload);

        expect(res.status).toBe(201);
        const created = res.body.sale as SaleDto;
        expect(created).toMatchObject(payload);

        const { data, error } = await getTestDb().from("sale").select("*").eq("id", created.id).maybeSingle();
        expect(error).toBeNull();
        expect(data).toMatchObject(payload);
    });

    it("PUT /api/sales/:id updates an existing sale", async () => {
        const sale = await createSaleRecord(buildSale());
        const updatePayload = { total: 250.75 };

        const res = await agent.put(`/api/sales/${sale.id}`).send(updatePayload);

        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty("message", "Venta actualizada correctamente");
        expect(res.body.sale).toMatchObject({ id: sale.id, ...updatePayload });

        const { data, error } = await getTestDb().from("sale").select("*").eq("id", sale.id).maybeSingle();
        expect(error).toBeNull();
        expect(data).toMatchObject({ id: sale.id, ...updatePayload });
    });

    it("DELETE /api/sales/:id removes an existing sale", async () => {
        const sale = await createSaleRecord(buildSale());

        const res = await agent.delete(`/api/sales/${sale.id}`);

        expect(res.status).toBe(200);
        expect(res.body).toEqual({ message: "Venta eliminada correctamente" });

        const { data, error } = await getTestDb().from("sale").select("*").eq("id", sale.id).maybeSingle();
        expect(error).toBeNull();
        expect(data).toBeNull();
    });

    it("covers GET :id, 401/403 auth, 404, 400 cases", async () => {
        const s1 = await createSaleRecord(buildSale());

        expect((await request(app).get("/api/sales")).status).toBe(401);
        expect((await agent.get(`/api/sales/${s1.id}`)).status).toBe(200);
        expect((await agent.get("/api/sales/99999999")).status).toBe(404);
        expect((await agent.put("/api/sales/99999999").send({ total: 10 })).status).toBe(404);
        expect((await agent.delete("/api/sales/99999999")).status).toBe(404);
        expect((await agent.post("/api/sales").send({ ...buildSale(), cashier_id: 99999999 })).status).toBe(400);
        expect((await agent.put(`/api/sales/${s1.id}`).send({ cashier_id: 99999999 })).status).toBe(400);
        expect((await agent.put(`/api/sales/${s1.id}`).send({})).status).toBe(400);
        expect((await agent.post("/api/sales").send([])).status).toBe(400);
    });
});
