import { body, param } from "express-validator";
import {
    validateAllowedBody,
    validatePositiveIntParam,
} from "./validators.ts";
import { validate } from "../middlewares/validateData.ts";

const allowedFields = ["name", "price", "cost", "stock", "id_category", "barcode"];

const validation = (field: string, location: "body" | "param" = "body", optional: boolean = false) => {
    const validator = location === "body" ? body(field) : param(field);

    if (optional) validator.optional();

    switch (field) {
        case "id_category":
            return validator
                .isInt({ min: 1 })
                .withMessage("El ID de categoría debe ser un número entero positivo");

        case "name":
            return validator
                .isString()
                .withMessage("El nombre debe ser una cadena de texto")
                .trim()
                .notEmpty()
                .withMessage("El nombre es obligatorio")
                .isLength({ max: 150 })
                .withMessage("El nombre debe tener máximo 150 caracteres");

        case "cost":
            return validator
                .isDecimal({ decimal_digits: "0,2" })
                .withMessage("El costo debe ser un número válido con un máximo de 2 decimales")
                .bail()
                .isFloat({ min: 0, max: 99999999.99 })
                .withMessage("El costo está fuera de rango")
                .toFloat();

        case "price":
            return validator
                .isDecimal({ decimal_digits: "0,2" })
                .withMessage("El precio debe ser un número válido con un máximo de 2 decimales")
                .bail()
                .isFloat({ min: 0, max: 99999999.99 })
                .withMessage("El precio está fuera de rango")
                .toFloat();

        case "stock":
            return validator
                .isDecimal({ decimal_digits: "0,3" })
                .withMessage("El stock debe ser un número válido con un máximo de 3 decimales")
                .bail()
                .isFloat({ min: 0, max: 9999999.999 })
                .withMessage("El stock está fuera de rango")
                .toFloat();

        case "barcode":
            return validator
                .optional({ values: "falsy" })
                .isString()
                .withMessage("El código de barras debe ser una cadena de texto")
                .trim()
                .isLength({ max: 50 })
                .withMessage("El código de barras debe tener máximo 50 caracteres");

        default:
            throw new Error(`No hay validación definida para el campo: ${field}`);
    }
};

export class ProductValidator {
    public static validateProductId = validatePositiveIntParam("id", "El ID del producto");

    public static validateCategoryId = validatePositiveIntParam("categoryId", "El ID de categoría");

    public static validateCreateProduct = [
        validateAllowedBody(allowedFields),
        validation("name"),
        validation("price"),
        validation("cost"),
        validation("id_category"),
        validation("stock"),
        validation("barcode"),
        validate
    ];

    public static validateUpdateProduct = [
        validateAllowedBody(allowedFields, { requireNonEmpty: true }),
        validation("name", "body", true),
        validation("price", "body", true),
        validation("cost", "body", true),
        validation("id_category", "body", true),
        validation("stock", "body", true),
        validation("barcode", "body", true),
        validate
    ];

}
