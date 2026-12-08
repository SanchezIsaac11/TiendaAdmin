export interface ProductDto {
    id: number;
    name: string;
    price: number;
    cost: number;
    stock: number;
    id_category: number;
    barcode?: string | null;
}

export interface CategoryDto {
    id: number;
    name: string;
}

export interface CreateProductDto {
    name: string;
    price: number;
    cost: number;
    stock: number;
    id_category: number;
    barcode?: string | null;
}

export type UpdateProductDto = Partial<CreateProductDto>;
