import type { Request, Response, NextFunction } from "express";
import { validationResult } from "express-validator";

/** Returns a 400 error if express-validator recorded validation failures. */
export const validate = (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({ message: "Los datos enviados no son válidos", errors: errors.array() });
    }

    return next();
};
