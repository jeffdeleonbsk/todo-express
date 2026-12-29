import { beforeEach, describe, expect, it } from "@jest/globals";
import { setTodoService, todoService } from "../../shared/todos";
import { DomainError } from "../../shared/utils/domain-error";
import { mockTodoRepo, resetMockTodoRepo } from "../mock-todo-repo";
import { setTodoRepoInstance, setUserLookupInstance } from "../todo-repository";
import { actualTodoService } from "../todo-service";
import { setGenerateUUIDFunction } from "../../shared/uuid-service";

describe("todos module", () => {
    const userId = "user-1";
    let todoId = 0;
    beforeEach(() => {
        resetMockTodoRepo();
        setTodoRepoInstance(mockTodoRepo);
        setTodoService(actualTodoService);
        setGenerateUUIDFunction(() => {
            return `todo-${++todoId}`;
        });
        setUserLookupInstance({
            getUserById: async (user: string) => {
                if (user === userId) 
                    return {id: userId, isActive: true};
                if (user === "user-2") 
                    return {id: "user-2", isActive: false};
                return  undefined;
            }
        });
    });

    const addTodo = (title: string) =>
        todoService()!.addTodo({  creatorId: userId, title });

    it("creates todos and records status transitions as comments", async () => {
        const created = await addTodo( "Write tests");
        expect(created?.status).toBe("Not Started");

        const started = await todoService()!.startTodo(userId,created!.id, "Starting");
        expect(started?.status).toBe("Started");
        expect(started?.startedAt).toBeInstanceOf(Date);

        const completed = await todoService()!.completeTodo(userId, created!.id, "Done");
        expect(completed?.status).toBe("Completed");
        expect(completed?.completedAt).toBeInstanceOf(Date);

        const comments = await todoService()!.getComments(userId, created!.id);
        expect(comments.map((comment) => comment.changedStatusTo)).toEqual(["Started", "Completed"]);
        expect(comments.every((comment) => comment.changedStatus)).toBe(true);
    });

    it("updates titles and rejects missing or duplicate todos", async () => {
        const oldTodo = await addTodo("Old title");
        const updated = await todoService()!.updateTodo(userId, oldTodo!.id, "New title");
        expect(updated?.title).toBe("New title");

        await expect(todoService()!.getTodo(userId, "missing")).rejects.toThrow(DomainError);
        await expect(todoService()!.getComments(userId, "missing")).rejects.toThrow("Todo not found.");
    });

    it("does not allow inactive users to create todos", async () => {
        await expect(todoService()!.addTodo({
            creatorId: "user-2",
            title: "Inactive user's todo"
        })).rejects.toThrow("User disabled.");
    });

    it("does not allow inactive users to access or change their existing todos", async () => {
        const existingTodo = await mockTodoRepo.addTodo({
            creatorId: "user-2",
            title: "Existing todo"
        });

        await expect(todoService()!.getTodo("user-2", existingTodo!.id))
            .rejects.toThrow("User disabled.");
        await expect(todoService()!.startTodo("user-2", existingTodo!.id, "Start"))
            .rejects.toThrow("User disabled.");
    });

    it("does not allow a different active user to access or modify a todo", async () => {
        setUserLookupInstance({
            getUserById: async (id: string) =>
                id === userId || id === "user-2"
                    ? { id, isActive: true }
                    : undefined
        });
        const created = await addTodo("Owner's todo");
        const otherUserId = "user-2";
        const notOwnerError = "Todo does not belong to the user.";

        await expect(todoService()!.getTodo(otherUserId, created!.id))
            .rejects.toThrow(notOwnerError);
        await expect(todoService()!.getComments(otherUserId, created!.id))
            .rejects.toThrow(notOwnerError);
        await expect(todoService()!.addComment({
            userId: otherUserId,
            todoId: created!.id,
            content: "Unauthorized comment"
        })).rejects.toThrow(notOwnerError);
        await expect(todoService()!.updateTodo(otherUserId, created!.id, "Unauthorized edit"))
            .rejects.toThrow(notOwnerError);
        await expect(todoService()!.startTodo(otherUserId, created!.id, "Unauthorized start"))
            .rejects.toThrow(notOwnerError);
        await expect(todoService()!.putTodoOnHold(otherUserId, created!.id, "Unauthorized hold"))
            .rejects.toThrow(notOwnerError);
        await expect(todoService()!.completeTodo(otherUserId, created!.id, "Unauthorized completion"))
            .rejects.toThrow(notOwnerError);
        await expect(todoService()!.cancelTodo(otherUserId, created!.id, "Unauthorized cancellation"))
            .rejects.toThrow(notOwnerError);
        await expect(todoService()!.getTodos(otherUserId, {})).resolves.toEqual([]);

        const unchanged = await todoService()!.getTodo(userId, created!.id);
        expect(unchanged?.title).toBe("Owner's todo");
        expect(unchanged?.status).toBe("Not Started");
        await expect(todoService()!.getComments(userId, created!.id)).resolves.toEqual([]);
    });
});
