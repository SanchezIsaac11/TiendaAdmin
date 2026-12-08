import supabase from "../../src/config/supabase.connection.ts";

export function getTestDb() {
    return supabase;
}
