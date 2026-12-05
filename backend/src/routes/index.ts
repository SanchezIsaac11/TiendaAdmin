import { Router } from "express";
import { AuthRoutes } from "../modules/auth/auth.routes.ts";
import { ProductRoutes } from "../modules/products/products.routes.ts";
import { SaleRoutes } from "../modules/sales/sales.routes.ts";
import { UserRoutes } from "../modules/users/users.routes.ts";

export class AppRoutes {
    static get router(): Router {
        const router = Router();
        const authRouter = AuthRoutes.router;

        router.use("/auth", authRouter);
        router.use("/products", ProductRoutes.router);
        router.use("/sales", SaleRoutes.router);
        router.use("/users", authRouter); // Alias temporal: /users/login, /logout y /me
        router.use("/users", UserRoutes.router);
        return router;
    }
}
