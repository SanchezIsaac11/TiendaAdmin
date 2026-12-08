import { beforeAll, describe, expect, it } from "vitest";
import type { Express } from "express";
import request, { type Agent } from "supertest";
import { createTestApp } from "../../helpers/testApp.ts";
import { assertTestEnv } from "../../helpers/testEnv.ts";

describe("Auth API integration", () => {
    let app: Express;
    let agent: Agent;
    let testEnv: ReturnType<typeof assertTestEnv>;

    beforeAll(() => {
        testEnv = assertTestEnv();
        app = createTestApp();
        agent = request.agent(app);
    });

    it("POST /api/auth/login rejects invalid credentials", async () => {
        const res = await agent.post("/api/auth/login").send({
            name: testEnv.testUserName,
            password: "wrong_password",
        });

        expect(res.status).toBe(401);
    });

    it("POST /api/auth/login authenticates user and sets session", async () => {
        const res = await agent.post("/api/auth/login").send({
            name: testEnv.testUserName,
            password: testEnv.testUserPassword,
        });

        expect(res.status).toBe(200);
        expect(res.body.user).toMatchObject({ name: testEnv.testUserName });
    });

    it("GET /api/auth/me returns current authenticated user", async () => {
        const res = await agent.get("/api/auth/me");

        expect(res.status).toBe(200);
        expect(res.body).toMatchObject({ name: testEnv.testUserName });
    });

    it("POST /api/auth/logout clears session", async () => {
        const res = await agent.post("/api/auth/logout");
        expect(res.status).toBe(200);

        const meRes = await agent.get("/api/auth/me");
        expect(meRes.status).toBe(401);
    });
});
