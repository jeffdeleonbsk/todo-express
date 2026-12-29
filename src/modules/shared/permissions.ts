export interface IPermissionService {
    addRole(role: Role): Promise<Role | undefined>;
    activateRole(roleCode: string): Promise<Role | undefined>;
    deactivateRole(roleCode: string): Promise<Role | undefined>;
    addModule(module: Module): Promise<Module | undefined>;
    activateModule(moduleCode: string): Promise<Module | undefined>;
    deactivateModule(moduleCode: string): Promise<Module | undefined>;
    addActionModule(actionModule: ActionModule): Promise<ActionModule | undefined>;
    activateActionModule(moduleCode: string, action: string): Promise<ActionModule | undefined>;
    deactivateActionModule(moduleCode: string, action: string): Promise<ActionModule | undefined>;
    addPermission(permission: Permission): Promise<Permission | undefined>;
    updatePermission(permission: Permission): Promise<Permission | undefined>;
    getPermissionsForRole(roleCode: string): Promise<Permission[]>;
    assignRoleToUser(userRole: UserRole): Promise<UserRole | undefined>;
    removeRoleFromUser(userId: string, roleCode: string): Promise<boolean>;
    can(userId: string, moduleCode: string, action: string): Promise<boolean>;
}
export type Role = {
    code: string;
    isActive: boolean;
}
export type Module = {
    code: string;
    isActive: boolean;
}
export type ActionModule = {
    module: string;
    action: string;
    isActive: boolean;
}
export type Permission = {
    module: string;
    action: string;
    role: string;
    isAllowed: boolean;
}
export type UserRole = {
    userId: string;
    role: string;  
}
export type PermissionService = IPermissionService | null;

let permissionServiceInstance: PermissionService = null;
export const setPermissionService = (service: PermissionService): void => {
    permissionServiceInstance = service;
};
export const permissionService = (): PermissionService => permissionServiceInstance;

export const isAllowed = async (userId: string, moduleCode: string, action: string): Promise<boolean> => {
    const service = permissionService();
    if (!service) {
        return false;
    }
    return await service.can(userId, moduleCode, action);
};