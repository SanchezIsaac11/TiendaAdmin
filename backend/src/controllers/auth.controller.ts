import type { Request, Response } from "express";
import supabase from "../config/supabase.connection.ts";
import type { AuthUserDto } from "../dtos/index.ts";
import { comparePassword } from "../utils/password.util.ts";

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

            if (!user) {
                return res.status(401).json({ message: "Nombre de usuario o contraseña inválidos" });
            }

            const match = await comparePassword(password, user.password);

            if (!match) {
                return res.status(401).json({ message: "Nombre de usuario o contraseña inválidos" });
            }

            const authUser: AuthUserDto = {
                id: user.id,
                name: user.name,
                role: user.role,
            };
            req.session.user = authUser;

            console.log("User logged in:", req.session.user);
            return res.status(200).json({ message: "Usuario conectado correctamente", user: authUser });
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

        const authUser: AuthUserDto = {
            id: req.session.user.id,
            name: req.session.user.name,
            role: req.session.user.role,
        };

        return res.status(200).json(authUser);
    }
}

