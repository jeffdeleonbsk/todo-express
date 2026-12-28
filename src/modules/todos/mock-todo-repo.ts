import { CreateTodoDTO, TodoComment, TodoDTO } from "../shared/todo";
import { TodoRepository } from "./todo-repository";

let todoList: TodoDTO[] = [];
let commentList: TodoComment[] = [];

export const resetMockTodoRepo = (): void => {
    todoList = [];
    commentList = [];
};

export const mockTodoRepo: TodoRepository = {
    addTodo: async (todo: CreateTodoDTO): Promise<TodoDTO | undefined> => {
        const newTodo: TodoDTO = {
            ...todo,
            status: "Not Started",
            createdAt: new Date(),
            startedAt: undefined,
            completedAt: undefined,
            cancelledAt: undefined,
            cancellationReason: undefined
        };
        todoList.push(newTodo);
        return { ...newTodo };
    },
    addComment: async (comment: TodoComment): Promise<TodoComment | undefined> => {
        commentList.push(comment);
        return { ...comment };
    },
    getTodo: async (todoId: string): Promise<TodoDTO | undefined> => {
        const todo = todoList.find((item) => item.id === todoId);
        return todo ? { ...todo } : undefined;
    },
    getTodos: async (): Promise<TodoDTO[]> => todoList.map((todo) => ({ ...todo })),
    getComments: async (todoId: string): Promise<TodoComment[]> =>
        commentList
            .filter((comment) => comment.todoId === todoId)
            .map((comment) => ({ ...comment })),
    updateTodo: async (
        todoId: string,
        updatedFields: Partial<Omit<TodoDTO, "id" | "creatorId" | "createdAt">>
    ): Promise<TodoDTO | undefined> => {
        const todo = todoList.find((item) => item.id === todoId);
        if (!todo) {
            return undefined;
        }
        Object.assign(todo, updatedFields);
        return { ...todo };
    }
};
