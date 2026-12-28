
import { buildAuth } from "./auth-builder";
import { buildTodos } from "./todos-builder";

export const buildApp = () => {
    buildAuth();
    buildTodos();
}