import { Router } from "express";
import { UserController } from "../controllers/users.controller.ts";
import { UserValidator } from "../validators/users.ts";
import { isAuthMiddleware } from "../middlewares/auth.ts";
import { isAdmin } from "../middlewares/role.ts";

export class UserRoutes {
    static get router(): Router {
        const router = Router();
        const userController = new UserController();

        router.get("/", isAuthMiddleware, isAdmin, userController.getUsers);
        router.get("/:id", isAuthMiddleware, isAdmin, UserValidator.validateUserId, userController.getUserById);
        router.post("/", isAuthMiddleware, isAdmin, UserValidator.validateCreateUser, userController.createUser);
        router.put("/:id", isAuthMiddleware, isAdmin, UserValidator.validateUserId, UserValidator.validateUpdateUser, userController.updateUserById);
        router.delete("/:id", isAuthMiddleware, isAdmin, UserValidator.validateUserId, userController.deleteUserById);

        return router;
    }
}
