import { Pagination, SortDirection } from "./utils/common";

export interface ITodoService {
    addTodo(todo: CreateTodoDTO): Promise<TodoDTO | undefined>;
    addComment(comment: AddTodoCommentDTO): Promise<TodoComment | undefined>;
    getTodo(userId: string, todoId: string): Promise<TodoDTO | undefined>;
    getTodos(userId: string, queryDto: TodoQueryDTO): Promise<TodoDTO[]>;
    getComments(userId: string, todoId: string): Promise<TodoComment[]>;
    updateTodo(userId: string, todoId: string, title: string): Promise<TodoDTO | undefined>;
    startTodo(userId: string,todoId: string, comment: string): Promise<TodoDTO | undefined>;
    putTodoOnHold(userId: string, todoId: string, comment: string): Promise<TodoDTO | undefined>;
    completeTodo(userId: string,todoId: string, comment: string): Promise<TodoDTO | undefined>;
    cancelTodo(userId: string, todoId: string, comment: string): Promise<TodoDTO | undefined>;
}

export type TodoStatus = "Not Started" | "Started" | "On Hold" | "Completed" | "Cancelled";

export type AddTodoCommentDTO = {
    todoId: string;
    userId: string;
    content: string;
};
export type TodoComment = {
    todoId: string;
    userId: string;
    content: string;
    createdAt: Date;
    changedStatus: boolean;
    changedStatusTo: TodoStatus | undefined;
};


export type TodoDTO = {
    id:string;
    creatorId:string;
    title: string;    
    status: TodoStatus;
    createdAt: Date;
    startedAt: Date | undefined;
    completedAt: Date | undefined;
    cancelledAt: Date | undefined;
    cancellationReason: string | undefined;
};
export type CreateTodoDTO = {
    creatorId:string;
    title: string;    
};
type TodoFilter = Partial<Omit<TodoDTO, "id">> & {
    search?: string;
    ids?: string[];
};
type TodoSorting = {
    field: "title" | "status" | "createdAt";
    direction: SortDirection   
}
export type TodoQueryDTO = {
    pagination?: Pagination;
    sorting?: TodoSorting;
    filter?: TodoFilter;
};

export type TodoService = ITodoService | null;

let todoServiceInstance: TodoService = null;
export const setTodoService = (service: TodoService): void => {
    todoServiceInstance = service;
};
export const todoService = (): TodoService => todoServiceInstance;
