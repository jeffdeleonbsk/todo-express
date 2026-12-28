import { Pagination, SortDirection } from "./utils/common";

export interface ITodoService {
    addTodo(todo: CreateTodoDTO): Promise<TodoDTO | undefined>;
    addComment(comment: AddTodoCommentDTO): Promise<TodoComment | undefined>;
    getTodo(todoId: string): Promise<TodoDTO | undefined>;
    getTodos(queryDto: TodoQueryDTO): Promise<TodoDTO[]>;
    getComments(todoId: string): Promise<TodoComment[]>;
    updateTodo(todoId: string, updatedFields: Partial<Omit<TodoDTO, "id"|"creatorId"|"createdAt">>): Promise<TodoDTO | undefined>;
    startTodo(todoId: string, comment: string): Promise<TodoDTO | undefined>;
    putTodoOnHold(todoId: string, comment: string): Promise<TodoDTO | undefined>;
    completeTodo(todoId: string, comment: string): Promise<TodoDTO | undefined>;
    cancelTodo(todoId: string, comment: string, cancellationReason: string): Promise<TodoDTO | undefined>;
}

export type TodoStatus = "Not Started" | "Started" | "On Hold" | "Completed" | "Cancelled";

export type AddTodoCommentDTO = {
    id: string;
    todoId: string;
    userId: string;
    content: string;
};
export type TodoComment = {
    id: string;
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
    id:string;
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
