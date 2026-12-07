export interface SaleDto {
    id: number;
    folio: string;
    total: number;
    date: string;
    cashier_id: number;
}

export interface CreateSaleDto {
    folio: string;
    total: number;
    date?: string;
    cashier_id: number;
}

export type UpdateSaleDto = Partial<CreateSaleDto>;
