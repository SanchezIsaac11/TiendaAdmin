import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import request, { type Agent } from "supertest";
import supabase from "../../src/config/supabase.connection.ts";
import { createAuthenticatedAgent } from "../helpers/authSession.ts";
import { createTestApp } from "../helpers/testApp.ts";
import { assertTestEnv } from "../helpers/testEnv.ts";

describe("Controllers error branches", () => {
    const app = createTestApp();
    let agent: Agent;

    beforeAll(async () => {
        const { testUserName, testUserPassword } = assertTestEnv();
        agent = await createAuthenticatedAgent(app, { name: testUserName, password: testUserPassword });
    });

    afterEach(() => vi.restoreAllMocks());

    it("returns 500 when DB throws", async () => {
        vi.spyOn(supabase, "from").mockImplementation(() => { throw new Error("DB"); });

        expect((await request(app).post("/api/auth/login").send({ name: "adri", password: "123" })).status).toBe(500);
        expect((await agent.get("/api/products")).status).toBe(500);
        expect((await agent.get("/api/products/1")).status).toBe(500);
        expect((await agent.get("/api/products/categories")).status).toBe(500);
        expect((await agent.get("/api/products/category/1")).status).toBe(500);
        expect((await agent.post("/api/products").send({ name: "P", price: 10, cost: 5, stock: 1, id_category: 1 })).status).toBe(500);
        expect((await agent.put("/api/products/1").send({ name: "P" })).status).toBe(500);
        expect((await agent.delete("/api/products/1")).status).toBe(500);
        expect((await agent.get("/api/sales")).status).toBe(500);
        expect((await agent.get("/api/sales/1")).status).toBe(500);
        expect((await agent.post("/api/sales").send({ folio: "F1", total: 10, cashier_id: 1 })).status).toBe(500);
        expect((await agent.put("/api/sales/1").send({ total: 10 })).status).toBe(500);
        expect((await agent.delete("/api/sales/1")).status).toBe(500);
        expect((await agent.get("/api/users")).status).toBe(500);
        expect((await agent.get("/api/users/1")).status).toBe(500);
        expect((await agent.post("/api/users").send({ name: "user1", password: "123", role: "cashier" })).status).toBe(500);
        expect((await agent.put("/api/users/1").send({ role: "admin" })).status).toBe(500);
        expect((await agent.delete("/api/users/1")).status).toBe(500);
    });

    it("returns 409 and 400 on pg error codes", async () => {
        vi.spyOn(supabase, "from").mockImplementation(() => { throw { code: "23505" }; });
        expect((await agent.post("/api/sales").send({ folio: "F1", total: 10, cashier_id: 1 })).status).toBe(409);
        expect((await agent.put("/api/sales/1").send({ total: 10 })).status).toBe(409);
        expect((await agent.post("/api/users").send({ name: "user1", password: "123", role: "cashier" })).status).toBe(409);
        expect((await agent.put("/api/users/1").send({ role: "admin" })).status).toBe(409);

        vi.spyOn(supabase, "from").mockImplementation(() => { throw { code: "23503" }; });
        expect((await agent.post("/api/sales").send({ folio: "F1", total: 10, cashier_id: 1 })).status).toBe(400);
        expect((await agent.put("/api/sales/1").send({ total: 10 })).status).toBe(400);
    });
});
