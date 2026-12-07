import { body, param } from "express-validator";
import {
    validateAllowedBody,
    validatePositiveIntParam,
} from "./validators.ts";
import { validate } from "../middlewares/validateData.ts";

const allowedFields = ["name", "password", "role"];
const allowedRoles = ["admin", "cashier"];

const validation = (field: string, location: "body" | "param" = "body", optional: boolean = false) => {
    const validator = location === "body" ? body(field) : param(field);

    if (optional) validator.optional();

    switch (field) {
        case "name":
            return validator
                .isString()
                .withMessage("El nombre de usuario debe ser una cadena de texto")
                .trim()
                .notEmpty()
                .withMessage("El nombre de usuario es obligatorio")
                .isLength({ min: 4, max: 255 })
                .withMessage("El nombre de usuario debe tener entre 4 y 255 caracteres");

        case "password":
            return validator
                .isString()
                .withMessage("La contraseña debe ser una cadena de texto")
                .trim()
                .notEmpty()
                .withMessage("La contraseña es obligatoria")
                .isLength({ max: 150 })
                .withMessage("La contraseña debe tener máximo 150 caracteres");

        case "role":
            return validator
                .isString()
                .withMessage("El rol debe ser una cadena de texto")
                .trim()
                .notEmpty()
                .withMessage("El rol es obligatorio")
                .isIn(allowedRoles)
                .withMessage("El rol debe ser 'admin' o 'cashier'");

        default:
            throw new Error(`No hay validación definida para el campo: ${field}`);
    }
};

export class UserValidator {
    public static validateUserId = validatePositiveIntParam("id", "El ID del usuario");

    public static validateUserName = [
        validation("name", "param"),
        validate
    ];

    public static validateCreateUser = [
        validateAllowedBody(allowedFields),
        validation("name"),
        validation("password"),
        validation("role"),
        validate
    ];

    public static validateUpdateUser = [
        validateAllowedBody(allowedFields, { requireNonEmpty: true }),
        validation("name", "body", true),
        validation("password", "body", true),
        validation("role", "body", true),
        validate
    ];
}
