import { body, param, validationResult } from "express-validator";
import type { RequestHandler } from "express";

export const validateRequest: RequestHandler = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        res.status(400).json({
            message: "Los datos enviados no son válidos",
            errors: errors.array(),
        });
        return;
    }

    next();
};

export const validatePositiveIntParam = (paramName = "id", label = "El ID") => [
    param(paramName)
        .isInt({ min: 1 })
        .withMessage(`${label} debe ser un número entero positivo`),
    validateRequest,
];

interface AllowedBodyOptions {
    requireNonEmpty?: boolean;
}

export const validateAllowedBody = (
    allowedFields: readonly string[],
    options: AllowedBodyOptions = {}
) =>
    body().custom((value) => {
        if (!value || typeof value !== "object" || Array.isArray(value)) {
            throw new Error("Los datos enviados no son válidos");
        }

        const fields = Object.keys(value);

        if (options.requireNonEmpty && fields.length === 0) {
            throw new Error("Debes enviar al menos un campo para actualizar");
        }

        const invalidFields = fields.filter((field) => !allowedFields.includes(field));

        if (invalidFields.length > 0) {
            throw new Error(`Campos no permitidos: ${invalidFields.join(", ")}`);
        }

        return true;
    });
