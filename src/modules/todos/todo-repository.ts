import { AddTodoCommentDTO, CreateTodoDTO, TodoComment, TodoDTO, TodoStatus, TodoWithCommentsDTO } from "../shared/todos";


export type TodoUser = {
    id: string;
    isActive: boolean;   
}
export type UserLookup = {
    getUserById: (userId: string) => Promise<TodoUser | undefined>;
};
export type TodoRepository = {
    addTodo: (todo: CreateTodoDTO) => Promise<TodoDTO | undefined>;
    addComment: (comment: AddTodoCommentDTO) => Promise<TodoComment | undefined>;
    getTodo: (todoId: string) => Promise<TodoDTO | undefined>;
    getTodos: (userId: string) => Promise<TodoDTO[]>;
    getComments: (todoId: string) => Promise<TodoComment[]>;
    updateTodo: (
        todoId: string,
        title: string
    ) => Promise<TodoDTO | undefined>;
    updateTodoStatus: (
        todoId: string,
        status: TodoStatus,
        comment: string,
        cancellationReason?: string
    ) => Promise<TodoDTO | undefined>;
    
    getCommentsOfTodos: (userId: string) => Promise<TodoWithCommentsDTO[]>;
};

let todoRepositoryInstance: TodoRepository | undefined;

export const setTodoRepoInstance = (instance: TodoRepository): void => {
    todoRepositoryInstance = instance;
};

export const todoRepo = (): TodoRepository | undefined => todoRepositoryInstance;

let userLookupInstance: UserLookup | undefined;

export const setUserLookupInstance = (instance: UserLookup): void => {
    userLookupInstance = instance;
};
export const userLookup = (): UserLookup | undefined => userLookupInstance;