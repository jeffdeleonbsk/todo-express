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
    getCommentsOfTodos(userId: string): Promise<TodoWithCommentsDTO[]>;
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

export type TodoWithCommentsDTO =  {
    todo: TodoDTO;
    comments: TodoComment[];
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
export const statusInArray = (status: TodoStatus, allowedStatuses: TodoStatus[]): boolean => {
    return allowedStatuses.includes(status);
}

export const validStatusforAction = (action: "update" | "addComment" |"start" | "hold" | "complete" | "cancel"): TodoStatus[] => {
    switch (action) {
        case "start":
            return ["Not Started", "On Hold"];
        case "hold":
            return ["Started"];
        case "complete":
            return ["Started"];
        case "cancel":
            return ["Not Started", "On Hold", "Started"];
        case "update":
            return ["Not Started"];
        case "addComment":
            return ["Not Started", "On Hold", "Started"];
    }
};

export const canDoAction = (todo: TodoDTO, action: "update" | "addComment" |"start" | "hold" | "complete" | "cancel"): boolean => {
    switch (action) {
        case "start":
            return statusInArray(todo.status, validStatusforAction("start"));  
        case "hold":
            return statusInArray(todo.status, validStatusforAction("hold"));
        case "complete":
            return statusInArray(todo.status, validStatusforAction("complete"));
        case "cancel":
            return statusInArray(todo.status, validStatusforAction("cancel"));
        case "update":
            return statusInArray(todo.status, validStatusforAction("update"));
        case "addComment":
            return statusInArray(todo.status, validStatusforAction("addComment"));
    }
}
