import type { Request, Response } from "express";
import supabase from "../config/supabase.connection.ts";
import type { CreateUserDto, UpdateUserDto, UserDto } from "../dtos/index.ts";
import { hashPassword } from "../utils/password.util.ts";

export class UserController {
    public async getUsers(_req: Request, res: Response) {
        try {
            const { data: users, error } = await supabase.from("user").select("id, name, role");

            if (error) throw error;

            return res.status(200).json(users as UserDto[]);
        } catch (error) {
            console.error("Error al obtener usuarios:", error);
            return res.status(500).json({ message: "Error interno del servidor" });
        }
    }

    public async getUserById(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { data: user, error } = await supabase.from("user").select("id, name, role").eq("id", id).maybeSingle();

            if (error) throw error;

            if (!user) return res.status(404).json({ message: "Usuario no encontrado" });

            return res.status(200).json(user as UserDto);
        } catch (error) {
            console.error("Error al obtener usuario:", error);
            return res.status(500).json({ message: "Error interno del servidor" });
        }
    }

    public async createUser(req: Request, res: Response) {
        try {
            const userDto: CreateUserDto = req.body;
            const hashedPassword = await hashPassword(userDto.password);
            const { data: user, error } = await supabase
                .from("user")
                .insert({ ...userDto, password: hashedPassword })
                .select("id, name, role")
                .single();

            if (error) throw error;

            return res.status(201).json({ message: "Usuario creado correctamente", user: user as UserDto, });
        } catch (error) {
            const pgError = error as { code?: string };

            if (pgError?.code === "23505") {
                return res.status(409).json({ message: "El usuario ya existe" });
            }

            console.error("Error al crear usuario:", error);
            return res.status(500).json({ message: "Error interno del servidor" });
        }
    }

    public async updateUserById(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const userDto: UpdateUserDto = { ...req.body };
            if (userDto.password) {
                userDto.password = await hashPassword(userDto.password);
            }
            const { data: user, error } = await supabase.from("user").update(userDto).eq("id", id).select("id, name, role").maybeSingle();

            if (error) throw error;

            if (!user) return res.status(404).json({ message: "Usuario no encontrado" });

            return res.status(200).json({ message: "Usuario actualizado correctamente", user: user as UserDto, });
        } catch (error) {
            const pgError = error as { code?: string };

            if (pgError?.code === "23505") {
                return res.status(409).json({ message: "El usuario ya existe" });
            }

            console.error("Error al actualizar usuario:", error);
            return res.status(500).json({ message: "Error interno del servidor" });
        }
    }

    public async deleteUserById(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { data: user, error } = await supabase.from("user").delete().eq("id", id).select("id, name, role").maybeSingle();

            if (error) throw error;

            if (!user) return res.status(404).json({ message: "Usuario no encontrado" });

            return res.status(200).json({ message: "Usuario eliminado correctamente" });
        } catch (error) {
            console.error("Error al eliminar usuario:", error);
            return res.status(500).json({ message: "Error interno del servidor" });
        }
    }
}
