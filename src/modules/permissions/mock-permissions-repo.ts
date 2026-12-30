import { ActionModule, Module, Permission, Role, UserRole } from "../shared/permissions";
import { PermissionsRepository } from "./permissions-repository";

let roles: Role[] = [];
let modules: Module[] = [];
let actionModules: ActionModule[] = [];
let permissions: Permission[] = [];
let userRoles: UserRole[] = [];

export const resetMockPermissionsRepo = (): void => {
    roles = [];
    modules = [];
    actionModules = [];
    permissions = [];
    userRoles = [];
};

export const mockPermissionsRepo: PermissionsRepository = {
    addRole: async (role) => {
        roles.push({ ...role });
        return { ...role };
    },
    getRole: async (roleCode) => {
        const role = roles.find((item) => item.code === roleCode);
        return role ? { ...role } : undefined;
    },
    setRoleActive: async (roleCode, isActive) => {
        const role = roles.find((item) => item.code === roleCode);
        if (!role) return undefined;
        role.isActive = isActive;
        return { ...role };
    },
    addModule: async (module) => {
        modules.push({ ...module });
        return { ...module };
    },
    getModule: async (moduleCode) => {
        const module = modules.find((item) => item.code === moduleCode);
        return module ? { ...module } : undefined;
    },
    setModuleActive: async (moduleCode, isActive) => {
        const module = modules.find((item) => item.code === moduleCode);
        if (!module) return undefined;
        module.isActive = isActive;
        return { ...module };
    },
    addActionModule: async (actionModule) => {
        actionModules.push({ ...actionModule });
        return { ...actionModule };
    },
    getActionModule: async (moduleCode, action) => {
        const actionModule = actionModules.find(
            (item) => item.module === moduleCode && item.action === action
        );
        return actionModule ? { ...actionModule } : undefined;
    },
    setActionModuleActive: async (moduleCode, action, isActive) => {
        const actionModule = actionModules.find(
            (item) => item.module === moduleCode && item.action === action
        );
        if (!actionModule) return undefined;
        actionModule.isActive = isActive;
        return { ...actionModule };
    },
    addPermission: async (permission) => {
        permissions.push({ ...permission });
        return { ...permission };
    },
    getPermission: async (moduleCode, action, roleCode) => {
        const permission = permissions.find(
            (item) => item.module === moduleCode
                && item.action === action
                && item.role === roleCode
        );
        return permission ? { ...permission } : undefined;
    },
    updatePermission: async (permission) => {
        const existing = permissions.find(
            (item) => item.module === permission.module
                && item.action === permission.action
                && item.role === permission.role
        );
        if (!existing) return undefined;
        existing.isAllowed = permission.isAllowed;
        return { ...existing };
    },
    getPermissionsForRole: async (roleCode) =>
        permissions.filter((item) => item.role === roleCode).map((item) => ({ ...item })),
    assignRoleToUser: async (userRole) => {
        userRoles.push({ ...userRole });
        return { ...userRole };
    },
    getUserRoles: async (userId) =>
        userRoles.filter((item) => item.userId === userId).map((item) => ({ ...item })),
    
    getActiveUserRoles: async (userId) => {
        const uroles = userRoles.filter((item) => item.userId === userId);
        return uroles.filter(usrRole =>
            roles.some(role => role.code === usrRole.role && role.isActive)
        );
    },
    removeRoleFromUser: async (userId, roleCode) => {
        const oldLength = userRoles.length;
        userRoles = userRoles.filter(
            (item) => item.userId !== userId || item.role !== roleCode
        );
        return userRoles.length < oldLength;
    }
};
