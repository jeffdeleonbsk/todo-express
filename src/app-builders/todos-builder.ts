import { setTodoRepoInstance, setUserLookupInstance } from "../modules/todos/todo-repository";
import { prismaTodoRepo } from "../prisma/repositories/todo-repository";
import { actualTodoService } from "../modules/todos/todo-service";
import { setTodoService } from "../modules/shared/todos";
import { auth } from "../modules/shared/auth";

export const buildTodos = () => {
    setTodoRepoInstance(prismaTodoRepo);
    setTodoService(actualTodoService);
    setUserLookupInstance({
        getUserById: async (userId: string) => {
            const user = await auth()!.getUser(userId);
            if (!user) {
                return undefined;
            }
            return {
                id: user.id,
                isActive: user.isActive
            };
        }
    });          
}