import { Router } from "express";
import { SaleController } from "../controllers/sales.controller.ts";
import { SaleValidator } from "../validators/sales.ts";
import { isAuthMiddleware } from "../middlewares/auth.ts";
import { isAdmin } from "../middlewares/role.ts";

export class SaleRoutes {
    static get router(): Router {
        const router = Router();
        const saleController = new SaleController();

        router.get("/", isAuthMiddleware, isAdmin, saleController.getSales);
        router.get("/:id", isAuthMiddleware, isAdmin, SaleValidator.validateSaleId, saleController.getSaleById);
        router.post("/", isAuthMiddleware, isAdmin, SaleValidator.validateCreateSale, saleController.createSale);
        router.put("/:id", isAuthMiddleware, isAdmin, SaleValidator.validateSaleId, SaleValidator.validateUpdateSale, saleController.updateSaleById);
        router.delete("/:id", isAuthMiddleware, isAdmin, SaleValidator.validateSaleId, saleController.deleteSaleById);

        return router;
    }
}

