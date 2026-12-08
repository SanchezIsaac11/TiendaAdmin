import { beforeAll, describe, expect, it } from "vitest";
import type { Express } from "express";
import type { Agent } from "supertest";
import type { CreateUserDto, UserDto } from "../../../src/dtos/index.ts";
import { createAuthenticatedAgent } from "../../helpers/authSession.ts";
import { createTestApp } from "../../helpers/testApp.ts";
import { getTestDb } from "../../helpers/testDb.ts";
import { assertTestEnv } from "../../helpers/testEnv.ts";

describe("Users API integration", () => {
    let app: Express;
    let agent: Agent;
    let seq = 0;

    const buildUser = (): CreateUserDto => ({
        name: `user_${Date.now()}_${++seq}`,
        password: "Password123!",
        role: "cashier",
    });

    const createUserRecord = async (payload: CreateUserDto): Promise<UserDto> => {
        const { data, error } = await getTestDb().from("user").insert(payload).select("id, name, role").single();
        if (error || !data) throw new Error(error?.message ?? "Failed to create user");
        return data as UserDto;
    };

    beforeAll(async () => {
        const testEnv = assertTestEnv();
        app = createTestApp();
        agent = await createAuthenticatedAgent(app, {
            name: testEnv.testUserName,
            password: testEnv.testUserPassword,
        });
    });

    it("GET /api/users returns all users", async () => {
        const user = await createUserRecord(buildUser());
        const res = await agent.get("/api/users");

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect((res.body as UserDto[]).find((u) => u.id === user.id)).toMatchObject({
            id: user.id,
            name: user.name,
            role: user.role,
        });
    });

    it("POST /api/users creates a new user", async () => {
        const payload = buildUser();
        const res = await agent.post("/api/users").send(payload);

        expect(res.status).toBe(201);
        const created = res.body.user as UserDto;
        expect(created).toMatchObject({ name: payload.name, role: payload.role });

        const { data, error } = await getTestDb().from("user").select("id, name, role").eq("id", created.id).maybeSingle();
        expect(error).toBeNull();
        expect(data).toMatchObject({ id: created.id, name: payload.name, role: payload.role });
    });

    it("PUT /api/users/:id updates an existing user", async () => {
        const user = await createUserRecord(buildUser());
        const updatePayload = { name: `upd_${Date.now()}_${++seq}`, role: "admin" as const };

        const res = await agent.put(`/api/users/${user.id}`).send(updatePayload);

        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty("message", "Usuario actualizado correctamente");
        expect(res.body.user).toMatchObject({ id: user.id, ...updatePayload });

        const { data, error } = await getTestDb().from("user").select("id, name, role").eq("id", user.id).maybeSingle();
        expect(error).toBeNull();
        expect(data).toMatchObject({ id: user.id, ...updatePayload });
    });

    it("DELETE /api/users/:id removes an existing user", async () => {
        const user = await createUserRecord(buildUser());

        const res = await agent.delete(`/api/users/${user.id}`);

        expect(res.status).toBe(200);
        expect(res.body).toEqual({ message: "Usuario eliminado correctamente" });

        const { data, error } = await getTestDb().from("user").select("id").eq("id", user.id).maybeSingle();
        expect(error).toBeNull();
        expect(data).toBeNull();
    });

    it("covers GET :id, 403 cashier role, 404 and 400 cases", async () => {
        const u1 = (await agent.post("/api/users").send(buildUser())).body.user as UserDto;
        const cashier = await createAuthenticatedAgent(app, { name: u1.name, password: "Password123!" });

        expect((await cashier.get("/api/users")).status).toBe(403);
        expect((await agent.get(`/api/users/${u1.id}`)).status).toBe(200);
        expect((await agent.get("/api/users/99999999")).status).toBe(404);
        expect((await agent.put("/api/users/99999999").send({ role: "admin" })).status).toBe(404);
        expect((await agent.delete("/api/users/99999999")).status).toBe(404);
        expect((await agent.put(`/api/users/${u1.id}`).send({})).status).toBe(400);
    });
});
