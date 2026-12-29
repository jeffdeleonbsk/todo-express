import type { AuthRepository } from "../../modules/auth/auth-repository";
import { AuthUserDTO } from "../../modules/shared/auth";
import { generateUUID } from "../../modules/shared/uuid-service";
import { prisma } from "../client";

type UserRecord = {
    id: string;
    userName: string;
    password: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
};

const toAuthUserDTO = (user: UserRecord): AuthUserDTO => ({
    id: user.id,
    userName: user.userName,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
});

export const prismaAuthRepo: AuthRepository = {
    create: async (input) => {
        const user = await prisma.user.create({
            data: {
                id: generateUUID(),
                userName: input.userName,
                password: input.password,
                isActive: true
            }
        });
        return toAuthUserDTO(user);
    },
    updatePassword: async (userId, newPassword) => {
        const existing = await prisma.user.findUnique({
            where: { id: userId },
            select: { id: true }
        });
        if (!existing) {
            return undefined;
        }
        const updated = await prisma.user.update({
            where: { id: userId },
            data: { password: newPassword }
        });
        return toAuthUserDTO(updated);
    },
    updateStatus: async (userId, newStatus) => {
        const existing = await prisma.user.findUnique({
            where: { id: userId },
            select: { id: true }
        });
        if (!existing) {
            return undefined;
        }
        const updated = await prisma.user.update({
            where: { id: userId },
            data: { isActive: newStatus }
        });
        return toAuthUserDTO(updated);
    },
    getPassword: async (userId) => {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { password: true }
        });
        return user?.password;
    },
    getByUserName: async (userName) => {
        const user = await prisma.user.findUnique({ where: { userName } });
        return user ? toAuthUserDTO(user) : undefined;
    },
    getByUserId: async (userId) => {
        const user = await prisma.user.findUnique({ where: { id: userId } });
        return user ? toAuthUserDTO(user) : undefined;
    },
    getUsers: async () => {
        const users = await prisma.user.findMany();
        return users.map(toAuthUserDTO);
    }
};
