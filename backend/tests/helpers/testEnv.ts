import fs from "node:fs";
import path from "node:path";

export interface TestEnvConfig {
    supabaseUrl: string;
    supabaseKey: string;
    sessionSecret: string;
    testUserName: string;
    testUserPassword: string;
}

const REQUIRED_VARS = [
    "SUPABASE_URL",
    "SUPABASE_PUBLISHABLE_KEY",
    "SESSION_SECRET",
    "TEST_USER_NAME",
    "TEST_USER_PASSWORD",
];

export function assertTestEnv(): TestEnvConfig {
    const envTestPath = path.resolve(process.cwd(), ".env.test");

    if (!fs.existsSync(envTestPath)) {
        throw new Error(
            "Missing backend/.env.test."
        );
    }

    const missing = REQUIRED_VARS.filter((key) => !process.env[key]?.trim());
    if (missing.length > 0) {
        throw new Error(
            `Missing variables in backend/.env.test: ${missing.join(", ")}`
        );
    }

    return {
        supabaseUrl: process.env.SUPABASE_URL!,
        supabaseKey: process.env.SUPABASE_PUBLISHABLE_KEY!,
        sessionSecret: process.env.SESSION_SECRET!,
        testUserName: process.env.TEST_USER_NAME!,
        testUserPassword: process.env.TEST_USER_PASSWORD!,
    };
}
