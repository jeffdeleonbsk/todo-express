import { ActionModule, Module, Permission, Role, UserRole } from "../shared/permissions";

export type PermissionsRepository = {
    addRole: (role: Role) => Promise<Role | undefined>;
    getRole: (roleCode: string) => Promise<Role | undefined>;
    setRoleActive: (roleCode: string, isActive: boolean) => Promise<Role | undefined>;
    addModule: (module: Module) => Promise<Module | undefined>;
    getModule: (moduleCode: string) => Promise<Module | undefined>;
    setModuleActive: (moduleCode: string, isActive: boolean) => Promise<Module | undefined>;
    addActionModule: (actionModule: ActionModule) => Promise<ActionModule | undefined>;
    getActionModule: (moduleCode: string, action: string) => Promise<ActionModule | undefined>;
    setActionModuleActive: (
        moduleCode: string,
        action: string,
        isActive: boolean
    ) => Promise<ActionModule | undefined>;
    addPermission: (permission: Permission) => Promise<Permission | undefined>;
    getPermission: (moduleCode: string, action: string, roleCode: string) => Promise<Permission | undefined>;
    updatePermission: (permission: Permission) => Promise<Permission | undefined>;
    getPermissionsForRole: (roleCode: string) => Promise<Permission[]>;
    assignRoleToUser: (userRole: UserRole) => Promise<UserRole | undefined>;
    getUserRoles: (userId: string) => Promise<UserRole[]>;
    getActiveUserRoles: (userId: string) => Promise<UserRole[]>;
    removeRoleFromUser: (userId: string, roleCode: string) => Promise<boolean>;
};

let permissionsRepositoryInstance: PermissionsRepository | undefined;

export const setPermissionsRepoInstance = (repository: PermissionsRepository): void => {
    permissionsRepositoryInstance = repository;
};

export const permissionsRepo = (): PermissionsRepository | undefined =>
    permissionsRepositoryInstance;
