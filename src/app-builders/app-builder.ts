
import { buildAuth } from "./auth-builder";
import { buildPermissions } from "./permissions-builder";
import { buildTodos } from "./todos-builder";

export const buildApp = () => {
    buildAuth();
    buildPermissions();
    buildTodos();
}