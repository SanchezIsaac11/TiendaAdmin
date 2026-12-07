import type { Request, Response } from "express";
import supabase from "../config/supabase.connection.ts";
import type {
    CreateSaleDto,
    SaleDto,
    UpdateSaleDto,
} from "../dtos/index.ts";

export class SaleController {
    public async getSales(_req: Request, res: Response) {
        try {
            const { data: sales, error } = await supabase.from("sale").select("*");

            if (error) throw error;

            return res.status(200).json(sales as SaleDto[]);
        } catch (error) {
            console.error("Error al obtener ventas:", error);
            return res.status(500).json({ message: "Error interno del servidor" });
        }
    }

    public async getSaleById(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { data: sale, error } = await supabase.from("sale").select("*").eq("id", id).maybeSingle();

            if (error) throw error;

            if (!sale) return res.status(404).json({ message: "Venta no encontrada" });

            return res.status(200).json(sale as SaleDto);
        } catch (error) {
            console.error("Error al obtener venta:", error);
            return res.status(500).json({ message: "Error interno del servidor" });
        }
    }

    public async createSale(req: Request, res: Response) {
        try {
            const saleDto: CreateSaleDto = req.body;
            const { data: sale, error } = await supabase.from("sale").insert(saleDto).select().single();

            if (error) throw error;

            return res.status(201).json({ message: "Venta registrada correctamente", sale: sale as SaleDto, });
        } catch (error) {
            const pgError = error as { code?: string };

            if (pgError?.code === "23505") {
                return res.status(409).json({ message: "El folio ya existe" });
            }

            if (pgError?.code === "23503") {
                return res.status(400).json({ message: "El cajero especificado no existe" });
            }

            console.error("Error al registrar venta:", error);
            return res.status(500).json({ message: "Error interno del servidor" });
        }
    }

    public async updateSaleById(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const saleDto: UpdateSaleDto = req.body;
            const { data: sale, error } = await supabase.from("sale").update(saleDto).eq("id", id).select().maybeSingle();

            if (error) throw error;

            if (!sale) return res.status(404).json({ message: "Venta no encontrada" });

            return res.status(200).json({ message: "Venta actualizada correctamente", sale: sale as SaleDto, });
        } catch (error) {
            const pgError = error as { code?: string };

            if (pgError?.code === "23505") {
                return res.status(409).json({ message: "El folio ya existe" });
            }

            if (pgError?.code === "23503") {
                return res.status(400).json({ message: "El cajero especificado no existe" });
            }

            console.error("Error al actualizar venta:", error);
            return res.status(500).json({ message: "Error interno del servidor" });
        }
    }

    public async deleteSaleById(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { data: sale, error } = await supabase.from("sale").delete().eq("id", id).select().maybeSingle();

            if (error) throw error;

            if (!sale) return res.status(404).json({ message: "Venta no encontrada" });

            return res.status(200).json({ message: "Venta eliminada correctamente" });
        } catch (error) {
            console.error("Error al eliminar venta:", error);
            return res.status(500).json({ message: "Error interno del servidor" });
        }
    }
}
