import { beforeAll, describe, expect, it } from "vitest";
import type { Express } from "express";
import type { Agent } from "supertest";
import type { ProductDto } from "../../../src/dtos/index.ts";
import { createAuthenticatedAgent } from "../../helpers/authSession.ts";
import { createTestApp } from "../../helpers/testApp.ts";
import { getTestDb } from "../../helpers/testDb.ts";
import { assertTestEnv } from "../../helpers/testEnv.ts";
import {
    buildCreateProduct,
    buildUpdateProduct,
    createProductRecord,
    resolveTestCategoryId,
} from "../../fixtures/products.fixture.ts";

describe("Products API integration", () => {
    let app: Express;
    let agent: Agent;
    let categoryId: number;
    const createdProductIds: number[] = [];

    beforeAll(async () => {
        const testEnv = assertTestEnv();
        app = createTestApp();
        agent = await createAuthenticatedAgent(app, {
            name: testEnv.testUserName,
            password: testEnv.testUserPassword,
        });
        categoryId = await resolveTestCategoryId();
    });

    it("GET all products from the test database", async () => {
        const product = await createProductRecord(buildCreateProduct(categoryId));
        createdProductIds.push(product.id);

        const response = await agent.get("/api/products");

        expect(response.status).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);

        const products = response.body as ProductDto[];
        const found = products.find((item) => item.id === product.id);

        expect(found).toBeDefined();
        expect(found).toMatchObject({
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
        const product = buildCreateProduct(categoryId);

        const response = await agent.post("/api/products").send(product);

        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty("product");

        const created = response.body.product as ProductDto;
        createdProductIds.push(created.id);

        expect(created).toMatchObject({
            name: product.name,
            price: product.price,
            cost: product.cost,
            stock: product.stock,
            id_category: product.id_category,
            barcode: product.barcode,
        });
        expect(typeof created.id).toBe("number");

        const db = getTestDb();
        const { data: persisted, error } = await db
            .from("products")
            .select("*")
            .eq("id", created.id)
            .maybeSingle();

        expect(error).toBeNull();
        expect(persisted).toMatchObject(product);
    });

    it("PUT /api/products/:id updates an existing product", async () => {
        const product = await createProductRecord(buildCreateProduct(categoryId));
        createdProductIds.push(product.id);

        const updatePayload = buildUpdateProduct();

        const response = await agent.put(`/api/products/${product.id}`).send(updatePayload);

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty("message", "Producto actualizado correctamente");
        expect(response.body).toHaveProperty("product");

        const updated = response.body.product as ProductDto;
        expect(updated).toMatchObject({
            id: product.id,
            ...updatePayload,
        });

        const db = getTestDb();
        const { data: persisted, error } = await db
            .from("products")
            .select("*")
            .eq("id", product.id)
            .maybeSingle();

        expect(error).toBeNull();
        expect(persisted).toMatchObject({
            id: product.id,
            ...updatePayload,
        });
    });

    it("DELETE /api/products/:id removes an existing product", async () => {
        const product = await createProductRecord(buildCreateProduct(categoryId));
        createdProductIds.push(product.id);

        const response = await agent.delete(`/api/products/${product.id}`);

        expect(response.status).toBe(200);
        expect(response.body).toEqual({ message: "Producto eliminado correctamente" });

        const db = getTestDb();
        const { data: persisted, error } = await db
            .from("products")
            .select("*")
            .eq("id", product.id)
            .maybeSingle();

        expect(error).toBeNull();
        expect(persisted).toBeNull();
    });
});
