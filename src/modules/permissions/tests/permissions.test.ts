import { beforeEach, describe, expect, it } from "@jest/globals";
import {
    isAllowed,
    permissionService,
    setPermissionService
} from "../../shared/permissions";
import { DomainError } from "../../shared/utils/domain-error";
import { mockPermissionsRepo, resetMockPermissionsRepo } from "../mock-permissions-repo";
import { setPermissionsRepoInstance } from "../permissions-repository";
import { actualPermissionService } from "../permissions-service";

describe("permissions module", () => {
    beforeEach(() => {
        resetMockPermissionsRepo();
        setPermissionsRepoInstance(mockPermissionsRepo);
        setPermissionService(actualPermissionService);
    });

    const setupPermission = async (isAllowed = true) => {
        await permissionService()!.addRole({ code: "member", isActive: true });
        await permissionService()!.addModule({ code: "todos", isActive: true });
        await permissionService()!.addActionModule({
            module: "todos",
            action: "read",
            isActive: true
        });
        await permissionService()!.addPermission({
            module: "todos",
            action: "read",
            role: "member",
            isAllowed
        });
        await permissionService()!.assignRoleToUser({ userId: "user-1", role: "member" });
    };

    it("allows an assigned user when role, module, action, and permission are active", async () => {
        await setupPermission();

        await expect(isAllowed("user-1", "todos", "read")).resolves.toBe(true);
        await expect(isAllowed("user-2", "todos", "read")).resolves.toBe(false);
    });

    it("denies access when any required permission layer is inactive", async () => {
        await setupPermission();

        await permissionService()!.deactivateRole("member");
        await expect(isAllowed("user-1", "todos", "read")).resolves.toBe(false);
        await permissionService()!.activateRole("member");

        await permissionService()!.deactivateModule("todos");
        await expect(isAllowed("user-1", "todos", "read")).resolves.toBe(false);
        await permissionService()!.activateModule("todos");

        await permissionService()!.deactivateActionModule("todos", "read");
        await expect(isAllowed("user-1", "todos", "read")).resolves.toBe(false);
    });

    it("supports updating and removing role assignments", async () => {
        await setupPermission(false);
        await expect(isAllowed("user-1", "todos", "read")).resolves.toBe(false);

        await permissionService()!.updatePermission({
            module: "todos",
            action: "read",
            role: "member",
            isAllowed: true
        });
        await expect(isAllowed("user-1", "todos", "read")).resolves.toBe(true);

        await expect(permissionService()!.removeRoleFromUser("user-1", "member")).resolves.toBe(true);
        await expect(isAllowed("user-1", "todos", "read")).resolves.toBe(false);
        await expect(permissionService()!.removeRoleFromUser("user-1", "member")).resolves.toBe(false);
    });

    it("rejects permissions and assignments for unknown roles or actions", async () => {
        await expect(permissionService()!.addPermission({
            module: "todos",
            action: "read",
            role: "missing",
            isAllowed: true
        })).rejects.toThrow(DomainError);
        await expect(permissionService()!.addActionModule({
            module: "missing",
            action: "read",
            isActive: true
        })).rejects.toThrow("Module not found.");
        await expect(permissionService()!.assignRoleToUser({
            userId: "user-1",
            role: "missing"
        })).rejects.toThrow("Role not found.");
    });
});
