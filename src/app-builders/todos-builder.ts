import { setTodoRepoInstance } from "../modules/todos/todo-repository";
import { mockTodoRepo } from "../modules/todos/mock-todo-repo";
import { actualTodoService } from "../modules/todos/todo-service";
import { setTodoService } from "../modules/shared/todo";


export const buildTodos = () => {
    setTodoRepoInstance(mockTodoRepo);
    setTodoService(actualTodoService);
}