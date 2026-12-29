import { AddTodoCommentDTO, CreateTodoDTO, TodoComment, TodoDTO, TodoStatus, TodoWithCommentsDTO } from "../shared/todos";
import { generateUUID } from "../shared/uuid-service";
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
            id: generateUUID(),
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
    addComment: async (comment: AddTodoCommentDTO): Promise<TodoComment | undefined> => {
        const newComment: TodoComment = {
            ...comment,
            createdAt: new Date(),
            changedStatus: false,
            changedStatusTo: undefined
        };
        commentList.push(newComment);
        return { ...newComment };
    },
    getTodo: async (todoId: string): Promise<TodoDTO | undefined> => {
        const todo = todoList.find((item) => item.id === todoId);
        return todo ? { ...todo } : undefined;
    },
    getTodos: async (userId: string): Promise<TodoDTO[]> => {
        return todoList.filter((todo) => todo.creatorId === userId).map((todo) => ({ ...todo }));
    },
    getComments: async (todoId: string): Promise<TodoComment[]> =>
        commentList
            .filter((comment) => comment.todoId === todoId)
            .map((comment) => ({ ...comment })),
    updateTodo: async (
        todoId: string,
        title: string
    ): Promise<TodoDTO | undefined> => {
        const todo = todoList.find((item) => item.id === todoId);
        if (!todo) {
            return undefined;
        }
        todo.title = title;
        return { ...todo };
    },
    updateTodoStatus: async(
            todoId: string,
            status: TodoStatus,
            comment: string,
            cancellationReason?: string
        ) : Promise<TodoDTO | undefined> => {
        const todo = todoList.find((item) => item.id === todoId);
        if (!todo) {
            return undefined;
        }
        todo.status = status;
        if (status === "Started") {
            todo.startedAt = new Date();
        } else if (status === "Completed") {
            todo.completedAt = new Date();
        } else if (status === "Cancelled") {
            todo.cancelledAt = new Date();
            todo.cancellationReason = cancellationReason ?? comment;
        }
        const newComment: TodoComment = {
            todoId,
            userId: todo.creatorId,
            content: comment,
            createdAt: new Date(),
            changedStatus: true,
            changedStatusTo: status
        };
        commentList.push(newComment);
        return { ...todo };
    },
    getCommentsOfTodos: async (userId: string): Promise<TodoWithCommentsDTO[]> => {        
        const todos = todoList.filter(todo => todo.creatorId === userId);
        const todoIds = todos.map(todo => todo.id);
        const comments = commentList.filter(comment => todoIds.includes(comment.todoId));
        return todos.map(todo => ({
            ...todo,
            comments: comments.filter(comment => comment.todoId === todo.id)
        }));
    }
};
