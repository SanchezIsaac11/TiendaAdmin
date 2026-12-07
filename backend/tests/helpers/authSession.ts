import type { Express } from "express";
import request, { type Agent } from "supertest";
import type { LoginDto } from "../../src/dtos/index.ts";

export async function createAuthenticatedAgent( app: Express, credentials: LoginDto ): Promise<Agent> {
    const agent = request.agent(app);
    const response = await agent.post("/api/auth/login").send(credentials);

    if (response.status !== 200) {
        throw new Error(
            `Failed to authenticate test user (${response.status}): ${JSON.stringify(response.body)}`
        );
    }

    return agent;
}
