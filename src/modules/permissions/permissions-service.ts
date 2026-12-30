import {
    ActionModule,
    IPermissionService,
    Module,
    Permission,
    Role,
    UserRole
} from "../shared/permissions";
import { DomainError } from "../shared/utils/domain-error";
import { permissionsRepo } from "./permissions-repository";

const getRepository = () => {
    const repository = permissionsRepo();
    if (!repository) {
        throw new Error("Permissions repository is not configured.");
    }
    return repository;
};

const requireRole = async (roleCode: string): Promise<Role> => {
    const role = await getRepository().getRole(roleCode);
    if (!role) {
        throw new DomainError("Role not found.");
    }
    return role;
};

const requireModule = async (moduleCode: string): Promise<Module> => {
    const module = await getRepository().getModule(moduleCode);
    if (!module) {
        throw new DomainError("Module not found.");
    }
    return module;
};

const requireActionModule = async (moduleCode: string, action: string): Promise<ActionModule> => {
    const actionModule = await getRepository().getActionModule(moduleCode, action);
    if (!actionModule) {
        throw new DomainError("Action is not registered for this module.");
    }
    return actionModule;
};

export const actualPermissionService: IPermissionService = {
    addRole: async (role: Role): Promise<Role | undefined> => {
        if (await getRepository().getRole(role.code)) {
            throw new DomainError("Role already exists.");
        }
        return getRepository().addRole(role);
    },
    activateRole: async (roleCode: string): Promise<Role | undefined> => {
        await requireRole(roleCode);
        return getRepository().setRoleActive(roleCode, true);
    },
    deactivateRole: async (roleCode: string): Promise<Role | undefined> => {
        await requireRole(roleCode);
        return getRepository().setRoleActive(roleCode, false);
    },
    addModule: async (module: Module): Promise<Module | undefined> => {
        if (await getRepository().getModule(module.code)) {
            throw new DomainError("Module already exists.");
        }
        return getRepository().addModule(module);
    },
    activateModule: async (moduleCode: string): Promise<Module | undefined> => {
        await requireModule(moduleCode);
        return getRepository().setModuleActive(moduleCode, true);
    },
    deactivateModule: async (moduleCode: string): Promise<Module | undefined> => {
        await requireModule(moduleCode);
        return getRepository().setModuleActive(moduleCode, false);
    },
    addActionModule: async (actionModule: ActionModule): Promise<ActionModule | undefined> => {
        await requireModule(actionModule.module);
        if (await getRepository().getActionModule(actionModule.module, actionModule.action)) {
            throw new DomainError("Action is already registered for this module.");
        }
        return getRepository().addActionModule(actionModule);
    },
    activateActionModule: async (moduleCode: string, action: string): Promise<ActionModule | undefined> => {
        await requireActionModule(moduleCode, action);
        return getRepository().setActionModuleActive(moduleCode, action, true);
    },
    deactivateActionModule: async (moduleCode: string, action: string): Promise<ActionModule | undefined> => {
        await requireActionModule(moduleCode, action);
        return getRepository().setActionModuleActive(moduleCode, action, false);
    },
    addPermission: async (permission: Permission): Promise<Permission | undefined> => {
        await requireRole(permission.role);
        await requireActionModule(permission.module, permission.action);
        if (await getRepository().getPermission(permission.module, permission.action, permission.role)) {
            throw new DomainError("Permission already exists.");
        }
        return getRepository().addPermission(permission);
    },
    updatePermission: async (permission: Permission): Promise<Permission | undefined> => {
        const existing = await getRepository().getPermission(
            permission.module,
            permission.action,
            permission.role
        );
        if (!existing) {
            throw new DomainError("Permission not found.");
        }
        return getRepository().updatePermission(permission);
    },
    getPermissionsForRole: async (roleCode: string): Promise<Permission[]> => {
        await requireRole(roleCode);
        return getRepository().getPermissionsForRole(roleCode);
    },
    assignRoleToUser: async (userRole: UserRole): Promise<UserRole | undefined> => {
        await requireRole(userRole.role);
        const alreadyAssigned = (await getRepository().getUserRoles(userRole.userId))
            .some((assignment) => assignment.role === userRole.role);
        if (alreadyAssigned) {
            throw new DomainError("Role is already assigned to this user.");
        }
        return getRepository().assignRoleToUser(userRole);
    },
    removeRoleFromUser: async (userId: string, roleCode: string): Promise<boolean> => {
        return getRepository().removeRoleFromUser(userId, roleCode);
    },
    can: async (userId: string, moduleCode: string, action: string): Promise<boolean> => {
        const module = await getRepository().getModule(moduleCode);
        if (!module?.isActive) {
            return false;
        }
        const actionModule = await getRepository().getActionModule(moduleCode, action);
        if (!actionModule?.isActive) {
            return false;
        }
        const userRoles = await getRepository().getActiveUserRoles(userId);
        for (const role of userRoles) {
            const permission = await getRepository().getPermission(moduleCode, action, role.role);
            if (permission && permission.isAllowed) {
                return true;
            }
        }
        return false;
    }
};
