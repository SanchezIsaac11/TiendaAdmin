import type { Request, Response } from "express";
import supabase from "../../config/supabase.connection.ts";

export class AuthController {
    public async login(req: Request, res: Response) {
        try {
            const { name, password } = req.body;
            const { data: user, error } = await supabase
                .from("user")
                .select("id, name, password, role")
                .eq("name", name)
                .maybeSingle();

            if (error) throw error;

            if (!user || user.password !== password) {
                return res.status(401).json({ message: "Nombre de usuario o contraseña inválidos" });
            }

            req.session.user = {
                id: user.id,
                name: user.name,
                role: user.role
            };

            console.log("User logged in:", req.session.user);
            return res.status(200).json({ message: "Usuario conectado correctamente", user: req.session.user });
        } catch (err) {
            console.error("Error logging in:", err);
            return res.status(500).json({ message: "Error interno del servidor" });
        }
    }

    /** Destroys the active server session and clears the session cookie. */
    public async logout(req: Request, res: Response) {
        req.session.destroy((err) => {
            if (err) {
                return res.status(500).json({ message: "Error al cerrar sesión" });
            }
            res.clearCookie("connect.sid");
            return res.status(200).json({ message: "Usuario desconectado correctamente" });
        });
    }

    /** Returns the currently authenticated session user, if any. */
    public async getCurrentUser(req: Request, res: Response) {
        if (!req.session.user) {
            return res.status(401).json({
                message: "Usuario no autenticado"
            });
        }

        return res.status(200).json(req.session.user);
    }
}

