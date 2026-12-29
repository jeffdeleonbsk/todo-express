import type { TodoRepository } from "../../modules/todos/todo-repository";
import { generateUUID } from "../../modules/shared/uuid-service";
import { prisma } from "../client";
import { toTodoCommentDTO, toTodoDTO, toTodoWithCommentsDTO } from "./todo-mappers";

export const prismaTodoRepo: TodoRepository = {
    addTodo: async (todo) => {
        const created = await prisma.todo.create({
            data: {
                id: generateUUID(),
                creatorId: todo.creatorId,
                title: todo.title
            }
        });
        return toTodoDTO(created);
    },
    addComment: async (comment) => {
        const created = await prisma.todoComment.create({
            data: {
                id: generateUUID(),
                todoId: comment.todoId,
                userId: comment.userId,
                content: comment.content,
                changedStatus: false
            }
        });
        return toTodoCommentDTO(created);
    },
    getTodo: async (todoId) => {
        const todo = await prisma.todo.findUnique({ where: { id: todoId } });
        return todo ? toTodoDTO(todo) : undefined;
    },
    getTodos: async (userId) => {
        const todos = await prisma.todo.findMany({
            where: { creatorId: userId },
            orderBy: { createdAt: "desc" }
        });
        return todos.map(toTodoDTO);
    },
    getComments: async (todoId) => {
        const comments = await prisma.todoComment.findMany({
            where: { todoId },
            orderBy: [{ createdAt: "asc" }, { id: "asc" }]
        });
        return comments.map(toTodoCommentDTO);
    },
    updateTodo: async (todoId, title) => {
        const existing = await prisma.todo.findUnique({
            where: { id: todoId },
            select: { id: true }
        });
        if (!existing) {
            return undefined;
        }
        const updated = await prisma.todo.update({
            where: { id: todoId },
            data: { title }
        });
        return toTodoDTO(updated);
    },
    updateTodoStatus: async (todoId, status, comment, cancellationReason) =>
        prisma.$transaction(async (transaction) => {
            const existing = await transaction.todo.findUnique({ where: { id: todoId } });
            if (!existing) {
                return undefined;
            }

            const now = new Date();
            const updateData: {
                status: string;
                startedAt?: Date;
                completedAt?: Date;
                cancelledAt?: Date;
                cancellationReason?: string;
            } = { status };
            if (status === "Started") {
                updateData.startedAt = now;
            } else if (status === "Completed") {
                updateData.completedAt = now;
            } else if (status === "Cancelled") {
                updateData.cancelledAt = now;
                updateData.cancellationReason = cancellationReason ?? comment;
            }

            const updated = await transaction.todo.update({
                where: { id: todoId },
                data: updateData
            });
            await transaction.todoComment.create({
                data: {
                    id: generateUUID(),
                    todoId,
                    userId: existing.creatorId,
                    content: comment,
                    changedStatus: true,
                    changedStatusTo: status
                }
            });
            return toTodoDTO(updated);
        }),
    getCommentsOfTodos: async (userId) => {
        const todos = await prisma.todo.findMany({
            where: { creatorId: userId },
            include: {
                comments: {
                    orderBy: [{ createdAt: "asc" }, { id: "asc" }]
                }
            },
            orderBy: { createdAt: "desc" }
        });
        return todos.map(toTodoWithCommentsDTO);
    }
};
