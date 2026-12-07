import type { Request, Response, NextFunction } from "express";

export const isAuthMiddleware = (req: Request, res: Response, next: NextFunction) => {
    if (!req.session.user) {
        return res.status(401).json({ message: "Unauthenticated" });
    }

    return next();
};
