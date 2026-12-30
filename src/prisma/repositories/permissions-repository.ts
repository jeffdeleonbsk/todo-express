import type { PermissionsRepository } from "../../modules/permissions/permissions-repository";
import { prisma } from "../client";

export const prismaPermissionsRepo: PermissionsRepository = {
    addRole: async (role) => prisma.role.create({ data: role }),
    getRole: async (roleCode) => {
        const ret = await prisma.role.findUnique({ where: { code: roleCode } });
        if (!ret) 
            return undefined;
        return ret;
    },
    setRoleActive: async (roleCode, isActive) => {
        const existing = await prisma.role.findUnique({
            where: { code: roleCode },
            select: { code: true }
        });
        if (!existing) return undefined;
        return prisma.role.update({ where: { code: roleCode }, data: { isActive } });
    },
    addModule: async (module) =>
        prisma.featureModule.create({ data: { code: module.code, isActive: module.isActive } })
            .then((record) => ({ code: record.code, isActive: record.isActive })),
    getModule: async (moduleCode) =>
        prisma.featureModule.findUnique({ where: { code: moduleCode } })
            .then((record) => record ? ({ code: record.code, isActive: record.isActive }) : undefined),
    setModuleActive: async (moduleCode, isActive) => {
        const existing = await prisma.featureModule.findUnique({
            where: { code: moduleCode },
            select: { code: true }
        });
        if (!existing) return undefined;
        const record = await prisma.featureModule.update({
            where: { code: moduleCode },
            data: { isActive }
        });
        return { code: record.code, isActive: record.isActive };
    },
    addActionModule: async (actionModule) => {
        const record = await prisma.actionModule.create({
            data: {
                module: actionModule.module,
                action: actionModule.action,
                isActive: actionModule.isActive
            }
        });
        return { module: record.module, action: record.action, isActive: record.isActive };
    },
    getActionModule: async (moduleCode, action) =>
        prisma.actionModule.findUnique({
            where: { module_action: { module: moduleCode, action } }
        }).then((record) => record
            ? { module: record.module, action: record.action, isActive: record.isActive }
            : undefined),
    setActionModuleActive: async (moduleCode, action, isActive) => {
        const where = { module_action: { module: moduleCode, action } };
        const existing = await prisma.actionModule.findUnique({ where, select: { module: true } });
        if (!existing) return undefined;
        const record = await prisma.actionModule.update({
            where,
            data: { isActive }
        });
        return { module: record.module, action: record.action, isActive: record.isActive };
    },
    addPermission: async (permission) => {
        const record = await prisma.permission.create({ data: permission });
        return {
            module: record.module,
            action: record.action,
            role: record.role,
            isAllowed: record.isAllowed
        };
    },
    getPermission: async (moduleCode, action, roleCode) =>
        prisma.permission.findUnique({
            where: { module_action_role: { module: moduleCode, action, role: roleCode } }
        }).then((record) => record
            ? {
                module: record.module,
                action: record.action,
                role: record.role,
                isAllowed: record.isAllowed
            }
            : undefined),
    updatePermission: async (permission) => {
        const record = await prisma.permission.update({
            where: {
                module_action_role: {
                    module: permission.module,
                    action: permission.action,
                    role: permission.role
                }
            },
            data: { isAllowed: permission.isAllowed }
        });
        return {
            module: record.module,
            action: record.action,
            role: record.role,
            isAllowed: record.isAllowed
        };
    },
    getPermissionsForRole: async (roleCode) => {
        const records = await prisma.permission.findMany({ where: { role: roleCode } });
        return records.map((record) => ({
            module: record.module,
            action: record.action,
            role: record.role,
            isAllowed: record.isAllowed
        }));
    },
    assignRoleToUser: async (userRole) => {
        const record = await prisma.userRole.create({ data: userRole });
        return { userId: record.userId, role: record.role };
    },
    getUserRoles: async (userId) => {
        const records = await prisma.userRole.findMany({ where: { userId } });
        return records.map((record) => ({ userId: record.userId, role: record.role }));
    },
    getActiveUserRoles: async (userId) => {
        // const records = await prisma.userRole.findMany({ where: { userId } });
        // return records.map((record) => ({ userId: record.userId, role: record.role }));
        const rows = await prisma.userRole.findMany({
            where: {
                userId,
                assignedRole: {
                isActive: true,
                },
            },
            select: {
                
                assignedRole: {
                select: {
                    roleCode: true,
                    isActive: true,
                },
                },
            },
            });

            return rows.map((row) => ({ userId: userId, role: row.assignedRole.roleCode }));
    },
    removeRoleFromUser: async (userId, roleCode) => {
        const { count } = await prisma.userRole.deleteMany({
            where: { userId, role: roleCode }
        });
        return count > 0;
    }
};
