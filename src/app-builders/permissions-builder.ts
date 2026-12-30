import { setPermissionService } from "../modules/shared/permissions";
import { actualPermissionService } from "../modules/permissions/permissions-service";
import { setPermissionsRepoInstance } from "../modules/permissions/permissions-repository";
import { prismaPermissionsRepo } from "../prisma/repositories/permissions-repository";

export const buildPermissions = (): void => {
    setPermissionsRepoInstance(prismaPermissionsRepo);
    setPermissionService(actualPermissionService);
};
