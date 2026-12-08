import { beforeAll, describe, expect, it } from "vitest";
import type { Express } from "express";
import type { Agent } from "supertest";
import type { CreateProductDto, ProductDto } from "../../../src/dtos/index.ts";
import { createAuthenticatedAgent } from "../../helpers/authSession.ts";
import { createTestApp } from "../../helpers/testApp.ts";
import { getTestDb } from "../../helpers/testDb.ts";
import { assertTestEnv } from "../../helpers/testEnv.ts";

describe("Products API integration", () => {
    let app: Express;
    let agent: Agent;
    let categoryId: number;
    let seq = 0;

    const buildProduct = (): CreateProductDto => ({
        name: "Product Test",
        price: 29.5,
        cost: 15.25,
        stock: 10,
        id_category: categoryId,
        barcode: `20${Date.now().toString().slice(-9)}${++seq}`,
    });

    const createProductRecord = async (payload: CreateProductDto): Promise<ProductDto> => {
        const { data, error } = await getTestDb().from("products").insert(payload).select().single();
        if (error || !data) throw new Error(error?.message ?? "Failed to create product");
        return data as ProductDto;
    };

    beforeAll(async () => {
        const testEnv = assertTestEnv();
        app = createTestApp();
        agent = await createAuthenticatedAgent(app, {
            name: testEnv.testUserName,
            password: testEnv.testUserPassword,
        });
        const { data, error } = await getTestDb().from("categories").select("id").limit(1).maybeSingle();
        if (error || !data) throw new Error(error?.message ?? "No categories found in test database");
        categoryId = data.id as number;
    });

    it("GET /api/products returns all products", async () => {
        const product = await createProductRecord(buildProduct());
        const res = await agent.get("/api/products");

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect((res.body as ProductDto[]).find((p) => p.id === product.id)).toMatchObject({
            id: product.id,
            name: product.name,
            price: product.price,
            cost: product.cost,
            stock: product.stock,
            id_category: product.id_category,
            barcode: product.barcode,
        });
    });

    it("POST /api/products creates a new product", async () => {
        const payload = buildProduct();
        const res = await agent.post("/api/products").send(payload);

        expect(res.status).toBe(201);
        const created = res.body.product as ProductDto;
        expect(created).toMatchObject(payload);

        const { data, error } = await getTestDb().from("products").select("*").eq("id", created.id).maybeSingle();
        expect(error).toBeNull();
        expect(data).toMatchObject(payload);
    });

    it("PUT /api/products/:id updates an existing product", async () => {
        const product = await createProductRecord(buildProduct());
        const updatePayload = { name: "Product Updated", price: 39.99, cost: 18.75, stock: 25 };

        const res = await agent.put(`/api/products/${product.id}`).send(updatePayload);

        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty("message", "Producto actualizado correctamente");
        expect(res.body.product).toMatchObject({ id: product.id, ...updatePayload });

        const { data, error } = await getTestDb().from("products").select("*").eq("id", product.id).maybeSingle();
        expect(error).toBeNull();
        expect(data).toMatchObject({ id: product.id, ...updatePayload });
    });

    it("DELETE /api/products/:id removes an existing product", async () => {
        const product = await createProductRecord(buildProduct());

        const res = await agent.delete(`/api/products/${product.id}`);

        expect(res.status).toBe(200);
        expect(res.body).toEqual({ message: "Producto eliminado correctamente" });

        const { data, error } = await getTestDb().from("products").select("*").eq("id", product.id).maybeSingle();
        expect(error).toBeNull();
        expect(data).toBeNull();
    });

    it("covers GET :id, categories, category/:categoryId, 400 and 404 cases", async () => {
        const product = await createProductRecord(buildProduct());

        expect((await agent.get(`/api/products/${product.id}`)).status).toBe(200);
        expect((await agent.get("/api/products/99999999")).status).toBe(404);
        expect((await agent.get("/api/products/categories")).status).toBe(200);
        expect((await agent.get(`/api/products/category/${categoryId}`)).status).toBe(200);
        expect((await agent.put("/api/products/99999999").send({ name: "X" })).status).toBe(404);
        expect((await agent.delete("/api/products/99999999")).status).toBe(404);
        expect((await agent.post("/api/products").send({ invalid: true })).status).toBe(400);
        expect((await agent.get("/api/products/abc")).status).toBe(400);
    });
});
