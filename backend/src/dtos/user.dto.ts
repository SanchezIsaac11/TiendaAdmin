export type UserRole = "admin" | "cashier";

export interface UserDto {
    id: number;
    name: string;
    role: UserRole;
}

export interface CreateUserDto {
    name: string;
    password: string;
    role: UserRole;
}

export type UpdateUserDto = Partial<CreateUserDto>;
