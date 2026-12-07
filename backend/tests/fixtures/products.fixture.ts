import type { CreateProductDto, ProductDto, UpdateProductDto } from "../../src/dtos/index.ts";
import { getTestDb } from "../helpers/testDb.ts";

export async function resolveTestCategoryId(): Promise<number> {
    const db = getTestDb();
    const { data, error } = await db.from("categories").select("id").limit(1).maybeSingle();

    if (error) {
        throw new Error(`Failed to query categories in test DB: ${error.message}`);
    }

    if (!data) {
        throw new Error( "No categories found in test database." );
    }

    return data.id as number;
}

export function buildCreateProduct( categoryId: number, overrides: Partial<CreateProductDto> = {} ): CreateProductDto {
    return {
        name: "Product Test",
        price: 29.5,
        cost: 15.25,
        stock: 10,
        id_category: categoryId,
        barcode: `20${Date.now().toString().slice(-10)}1`,
        ...overrides,
    };
}

export function buildUpdateProduct( overrides: UpdateProductDto = {} ): UpdateProductDto {
    return {
        name: "Product Updated",
        price: 39.99,
        cost: 18.75,
        stock: 25,
        ...overrides,
    };
}

export async function createProductRecord(payload: CreateProductDto): Promise<ProductDto> {
    const db = getTestDb();
    const { data, error } = await db.from("products").insert(payload).select().single();

    if (error || !data) {
        throw new Error(`Failed to create product fixture: ${error?.message ?? "unknown error"}`);
    }

    return data as ProductDto;
}
