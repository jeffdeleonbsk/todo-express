import { TodoComment, TodoDTO, TodoStatus, TodoWithCommentsDTO } from "../../modules/shared/todos";

type TodoRecord = {
    id: string;
    creatorId: string;
    title: string;
    status: string;
    createdAt: Date;
    startedAt: Date | null;
    completedAt: Date | null;
    cancelledAt: Date | null;
    cancellationReason: string | null;
};

type TodoCommentRecord = {
    todoId: string;
    userId: string;
    content: string;
    createdAt: Date;
    changedStatus: boolean;
    changedStatusTo: string | null;
};

const isTodoStatus = (status: string): status is TodoStatus =>
    status === "Not Started"
    || status === "Started"
    || status === "On Hold"
    || status === "Completed"
    || status === "Cancelled";

const toTodoStatus = (status: string): TodoStatus => {
    if (!isTodoStatus(status)) {
        throw new Error(`Unknown todo status stored in the database: ${status}`);
    }
    return status;
};

export const toTodoDTO = (todo: TodoRecord): TodoDTO => ({
    id: todo.id,
    creatorId: todo.creatorId,
    title: todo.title,
    status: toTodoStatus(todo.status),
    createdAt: todo.createdAt,
    startedAt: todo.startedAt ?? undefined,
    completedAt: todo.completedAt ?? undefined,
    cancelledAt: todo.cancelledAt ?? undefined,
    cancellationReason: todo.cancellationReason ?? undefined
});

export const toTodoCommentDTO = (comment: TodoCommentRecord): TodoComment => ({
    todoId: comment.todoId,
    userId: comment.userId,
    content: comment.content,
    createdAt: comment.createdAt,
    changedStatus: comment.changedStatus,
    changedStatusTo: comment.changedStatusTo === null
        ? undefined
        : toTodoStatus(comment.changedStatusTo)
});

export const toTodoWithCommentsDTO = (
    todo: TodoRecord & { comments: TodoCommentRecord[] }
): TodoWithCommentsDTO => ({
    ...toTodoDTO(todo),
    comments: todo.comments.map(toTodoCommentDTO)
});
