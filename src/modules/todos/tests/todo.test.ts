import { beforeEach, describe, expect, it } from "@jest/globals";
import { DomainError } from "../../shared/utils/domain-error";
import { setTodoService, todoService } from "../../shared/todo";
import { mockTodoRepo, resetMockTodoRepo } from "../mock-todo-repo";
import { setTodoRepoInstance } from "../todo-repository";
import { actualTodoService } from "../todo-service";

describe("todos module", () => {
    beforeEach(() => {
        resetMockTodoRepo();
        setTodoRepoInstance(mockTodoRepo);
        setTodoService(actualTodoService);
    });

    const addTodo = async (id: string, title: string) => {
        return todoService()!.addTodo({ id, creatorId: "user-1", title });
    };

    it("creates a todo and tracks status transitions and comments", async () => {
        const created = await addTodo("todo-1", "Write tests");
        expect(created?.status).toBe("Not Started");

        const started = await todoService()!.startTodo("todo-1", "Starting work");
        expect(started?.status).toBe("Started");
        expect(started?.startedAt).toBeInstanceOf(Date);

        const completed = await todoService()!.completeTodo("todo-1", "Finished");
        expect(completed?.status).toBe("Completed");
        expect(completed?.completedAt).toBeInstanceOf(Date);

        const comments = await todoService()!.getComments("todo-1");
        expect(comments).toHaveLength(2);
        expect(comments.map((comment) => comment.changedStatusTo)).toEqual(["Started", "Completed"]);
    });

    it("filters, sorts, and paginates todos", async () => {
        await addTodo("todo-1", "Write tests");
        await addTodo("todo-2", "Build service");

        const todos = await todoService()!.getTodos({
            filter: { search: "service" },
            sorting: { field: "title", direction: "asc" },
            pagination: { page: 1, pageSize: 1 }
        });

        expect(todos.map((todo) => todo.id)).toEqual(["todo-2"]);
    });

    it("throws a domain error when a todo does not exist", async () => {
        await expect(todoService()!.getTodo("missing")).rejects.toThrow(DomainError);
        await expect(todoService()!.getComments("missing")).rejects.toThrow("Todo not found.");
    });

    it("rejects duplicate IDs and invalid pagination", async () => {
        await addTodo("todo-1", "Write tests");
        await expect(addTodo("todo-1", "Duplicate")).rejects.toThrow("Todo already exists.");
        await expect(todoService()!.getTodos({ pagination: { page: 0, pageSize: 5 } }))
            .rejects.toThrow("Pagination values must be positive integers.");
    });
});
