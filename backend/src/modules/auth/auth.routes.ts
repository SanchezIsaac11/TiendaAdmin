import { Router } from "express";
import { AuthController } from "./auth.controller.ts";
import { loginValidator } from "./auth.validators.ts";
import { validate } from "../../middlewares/validateData.ts";

export class AuthRoutes {
    static get router(): Router {
        const router = Router();
        const authController = new AuthController();

        router.post("/login", loginValidator, validate, authController.login);
        router.post("/logout", authController.logout);
        router.get("/me", authController.getCurrentUser);

        return router;
    }
}

