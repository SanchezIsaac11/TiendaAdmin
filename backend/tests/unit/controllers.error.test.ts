import { afterEach, describe, expect, it, vi } from "vitest";
import supabase from "../../src/config/supabase.connection.ts";
import { AuthController } from "../../src/controllers/auth.controller.ts";
import { ProductController } from "../../src/controllers/products.controller.ts";
import { SaleController } from "../../src/controllers/sales.controller.ts";
import { UserController } from "../../src/controllers/users.controller.ts";

const mockRes = () => {
    const res = {
        statusCode: 200,
        body: null as unknown,
        status(code: number) { this.statusCode = code; return this; },
        json(data: unknown) { this.body = data; return this; },
        clearCookie() { return this; },
    };
    return res as unknown as Parameters<AuthController["login"]>[1] & { statusCode: number; body: unknown };
};

const mockChain = (error: unknown) => {
    const result = { data: null, error };
    const chain: Record<string, unknown> = {
        then: (resolve: (v: unknown) => void) => resolve(result),
    };
    for (const m of ["select", "insert", "update", "delete", "eq", "maybeSingle", "single"]) {
        chain[m] = () => chain;
    }
    return chain;
};

describe("Controllers error branches", () => {
    afterEach(() => vi.restoreAllMocks());

    it("handles 500 errors across all controllers", async () => {
        vi.spyOn(supabase, "from").mockImplementation(() => mockChain(new Error("DB")) as never);
        const req = { body: {}, params: { id: "1", categoryId: "1" }, session: { destroy: (cb: (e?: Error) => void) => cb(new Error("sess")) } } as never;

        const auth = new AuthController();
        for (const fn of [auth.login, auth.logout] as const) {
            const res = mockRes();
            await fn(req, res);
            expect(res.statusCode).toBe(500);
        }

        const prod = new ProductController();
        for (const fn of [prod.getProducts, prod.getProductById, prod.createProduct, prod.updateProductById, prod.deleteProductById, prod.getCategories, prod.getProductsByCategory]) {
            const res = mockRes();
            await fn(req, res);
            expect(res.statusCode).toBe(500);
        }

        const sale = new SaleController();
        for (const fn of [sale.getSales, sale.getSaleById, sale.createSale, sale.updateSaleById, sale.deleteSaleById]) {
            const res = mockRes();
            await fn(req, res);
            expect(res.statusCode).toBe(500);
        }

        const user = new UserController();
        for (const fn of [user.getUsers, user.getUserById, user.createUser, user.updateUserById, user.deleteUserById]) {
            const res = mockRes();
            await fn(req, res);
            expect(res.statusCode).toBe(500);
        }
    });

    it("handles 23505 and 23503 pg error codes in sales and users", async () => {
        const req = { body: {}, params: { id: "1" } } as never;
        const sale = new SaleController();
        const user = new UserController();

        vi.spyOn(supabase, "from").mockImplementation(() => mockChain({ code: "23505" }) as never);
        for (const fn of [sale.createSale, sale.updateSaleById, user.createUser, user.updateUserById]) {
            const res = mockRes();
            await fn(req, res);
            expect(res.statusCode).toBe(409);
        }

        vi.spyOn(supabase, "from").mockImplementation(() => mockChain({ code: "23503" }) as never);
        for (const fn of [sale.createSale, sale.updateSaleById]) {
            const res = mockRes();
            await fn(req, res);
            expect(res.statusCode).toBe(400);
        }
    });
});
