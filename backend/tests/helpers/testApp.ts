import type { Express } from "express";
import { Server } from "../../src/server.ts";
import { AppRoutes } from "../../src/routes/index.ts";

export function createTestApp(): Express {
    const allowedOrigins =
        process.env.ALLOWED_ORIGINS?.split(",")
            .map((origin) => origin.trim())
            .filter(Boolean) ?? [];

    const server = new Server({
        port: 0,
        routes: AppRoutes.router,
        origin: allowedOrigins,
    });

    return server.app;
}
