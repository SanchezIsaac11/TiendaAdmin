import { body, param } from "express-validator";
import {
    validateAllowedBody,
    validatePositiveIntParam,
} from "./validators.ts";
import { validate } from "../middlewares/validateData.ts";

const allowedFields = ["folio", "total", "date", "cashier_id"];

const validation = (field: string, location: "body" | "param" = "body", optional: boolean = false) => {
    const validator = location === "body" ? body(field) : param(field);

    if(optional) validator.optional();

    switch (field) {
        case "folio":
            return validator
                .isString()
                .withMessage("El folio debe ser una cadena de texto")
                .trim()
                .notEmpty()
                .withMessage("El folio es obligatorio")
                .isLength({ max: 100 })
                .withMessage("El folio debe tener máximo 100 caracteres");

        case "total":
            return validator
                .isDecimal({ decimal_digits: "0,2" })
                .withMessage("El total debe ser un número válido con un máximo de 2 decimales")
                .bail()
                .isFloat({ min: 0, max: 99999999.99 })
                .withMessage("El total está fuera de rango")
                .toFloat();

        case "date":
            return validator
                .optional()
                .isISO8601()
                .withMessage("La fecha debe tener un formato válido (ISO 8601)");

        case "cashier_id":
            return validator
                .isInt({ min: 1 })
                .withMessage("El ID del cajero debe ser un número entero positivo")
                .toInt();

        default:
            throw new Error(`No hay validación definida para el campo: ${field}`);
    }
};

export class SaleValidator {
    public static validateSaleId = validatePositiveIntParam("id", "El ID de la venta");

    public static validateCreateSale = [
        validateAllowedBody(allowedFields),
        validation("folio"),
        validation("total"),
        validation("date"),
        validation("cashier_id"),
        validate
    ];

    public static validateUpdateSale = [
        validateAllowedBody(allowedFields, { requireNonEmpty: true }),
        validation("folio", "body", true),
        validation("total", "body", true),
        validation("date", "body", true),
        validation("cashier_id", "body", true),
        validate
    ];

}

