import { Router } from "express";
import { ProductController } from "../controllers/products.controller.ts";
import { isAuthMiddleware } from "../middlewares/auth.ts";
import { ProductValidator } from "../validators/products.ts"

export class ProductRoutes {

    static get router(): Router {

        const router = Router();
        const productController = new ProductController();

        router.get("/", isAuthMiddleware, productController.getProducts);
        router.get("/categories", isAuthMiddleware, productController.getCategories);
        router.get("/:id", isAuthMiddleware, ProductValidator.validateProductId, productController.getProductById);
        router.get("/category/:categoryId", isAuthMiddleware, ProductValidator.validateCategoryId, productController.getProductsByCategory);
        router.post("/", isAuthMiddleware, ProductValidator.validateCreateProduct, productController.createProduct);
        router.put("/:id", isAuthMiddleware, ProductValidator.validateUpdateProduct, productController.updateProductById);
        router.delete("/:id", isAuthMiddleware, ProductValidator.validateProductId, productController.deleteProductById);

        return router;
    }
}
