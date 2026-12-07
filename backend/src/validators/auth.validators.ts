import { body } from "express-validator";

export const loginValidator = [
    body("name")
        .isString().withMessage("Name must be a string").bail()
        .trim().notEmpty().withMessage("Name is required"),
    body("password")
        .isString().withMessage("Password must be a string").bail()
        .notEmpty().withMessage("Password is required")
];

