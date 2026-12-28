import { CreateTodoDTO, TodoComment, TodoDTO } from "../shared/todo";

export type TodoRepository = {
    addTodo: (todo: CreateTodoDTO) => Promise<TodoDTO | undefined>;
    addComment: (comment: TodoComment) => Promise<TodoComment | undefined>;
    getTodo: (todoId: string) => Promise<TodoDTO | undefined>;
    getTodos: () => Promise<TodoDTO[]>;
    getComments: (todoId: string) => Promise<TodoComment[]>;
    updateTodo: (
        todoId: string,
        updatedFields: Partial<Omit<TodoDTO, "id" | "creatorId" | "createdAt">>
    ) => Promise<TodoDTO | undefined>;
};

let todoRepositoryInstance: TodoRepository | undefined;

export const setTodoRepoInstance = (instance: TodoRepository): void => {
    todoRepositoryInstance = instance;
};

export const todoRepo = (): TodoRepository | undefined => todoRepositoryInstance;
