import {
    CreateTodoDTO,
    ITodoService,
    TodoComment,
    TodoDTO,
    TodoQueryDTO,
    TodoStatus
} from "../shared/todo";
import { DomainError } from "../shared/utils/domain-error";
import { generateUUID } from "../shared/uuid-service";
import { todoRepo } from "./todo-repository";

const getRepository = () => {
    const repository = todoRepo();
    if (!repository) {
        throw new Error("Todo repository is not configured.");
    }
    return repository;
};

const requireTodo = async (todoId: string): Promise<TodoDTO> => {
    const todo = await getRepository().getTodo(todoId);
    if (!todo) {
        throw new DomainError("Todo not found.");
    }
    return todo;
};

const matchesFilter = (todo: TodoDTO, filter: NonNullable<TodoQueryDTO["filter"]>): boolean => {
    if (filter.search && !todo.title.toLocaleLowerCase().includes(filter.search.toLocaleLowerCase())) {
        return false;
    }
    if (filter.ids && !filter.ids.includes(todo.id)) {
        return false;
    }

    return (Object.keys(filter) as Array<keyof typeof filter>).every((key) => {
        if (key === "search" || key === "ids") {
            return true;
        }
        const expected = filter[key];
        if (expected === undefined) {
            return true;
        }
        const actual = todo[key];
        if (actual instanceof Date && expected instanceof Date) {
            return actual.getTime() === expected.getTime();
        }
        return actual === expected;
    });
};

const compareTodos = (
    left: TodoDTO,
    right: TodoDTO,
    field: "title" | "status" | "createdAt"
): number => {
    if (field === "createdAt") {
        return left.createdAt.getTime() - right.createdAt.getTime();
    }
    return left[field].localeCompare(right[field]);
};

const transitionTodo = async (
    todoId: string,
    content: string,
    status: TodoStatus,
    fields: Partial<Omit<TodoDTO, "id" | "creatorId" | "createdAt">> = {}
): Promise<TodoDTO | undefined> => {
    const existing = await requireTodo(todoId);
    const updated = await getRepository().updateTodo(todoId, { ...fields, status });
    if (!updated) {
        throw new DomainError("Todo not found.");
    }
    const comment: TodoComment = {
        id: generateUUID(),
        todoId,
        userId: existing.creatorId,
        content,
        createdAt: new Date(),
        changedStatus: true,
        changedStatusTo: status
    };
    await getRepository().addComment(comment);
    return updated;
};

export const actualTodoService: ITodoService = {
    addTodo: async (todo: CreateTodoDTO): Promise<TodoDTO | undefined> => {
        if (await getRepository().getTodo(todo.id)) {
            throw new DomainError("Todo already exists.");
        }
        return getRepository().addTodo(todo);
    },
    addComment: async (comment: TodoComment): Promise<TodoComment | undefined> => {
        await requireTodo(comment.todoId);
        return getRepository().addComment(comment);
    },
    getTodo: async (todoId: string): Promise<TodoDTO | undefined> => {
        return requireTodo(todoId);
    },
    getTodos: async (queryDto: TodoQueryDTO): Promise<TodoDTO[]> => {
        let results = await getRepository().getTodos();
        if (queryDto.filter) {
            results = results.filter((todo) => matchesFilter(todo, queryDto.filter!));
        }
        if (queryDto.sorting) {
            const { field, direction } = queryDto.sorting;
            results.sort((left, right) => compareTodos(left, right, field) * (direction === "asc" ? 1 : -1));
        }
        if (queryDto.pagination) {
            const { page, pageSize } = queryDto.pagination;
            if (!Number.isInteger(page) || page < 1 || !Number.isInteger(pageSize) || pageSize < 1) {
                throw new DomainError("Pagination values must be positive integers.");
            }
            const start = (page - 1) * pageSize;
            results = results.slice(start, start + pageSize);
        }
        return results;
    },
    getComments: async (todoId: string): Promise<TodoComment[]> => {
        await requireTodo(todoId);
        return getRepository().getComments(todoId);
    },
    updateTodo: async (todoId, updatedFields): Promise<TodoDTO | undefined> => {
        await requireTodo(todoId);
        const updated = await getRepository().updateTodo(todoId, updatedFields);
        if (!updated) {
            throw new DomainError("Todo not found.");
        }
        return updated;
    },
    startTodo: async (todoId: string, comment: string): Promise<TodoDTO | undefined> => {
        const existing = await requireTodo(todoId);
        return transitionTodo(todoId, comment, "Started", {
            startedAt: existing.startedAt ?? new Date()
        });
    },
    putTodoOnHold: async (todoId: string, comment: string): Promise<TodoDTO | undefined> =>
        transitionTodo(todoId, comment, "On Hold"),
    completeTodo: async (todoId: string, comment: string): Promise<TodoDTO | undefined> =>
        transitionTodo(todoId, comment, "Completed", { completedAt: new Date() }),
    cancelTodo: async (
        todoId: string,
        comment: string,
        cancellationReason: string
    ): Promise<TodoDTO | undefined> =>
        transitionTodo(todoId, comment, "Cancelled", {
            cancelledAt: new Date(),
            cancellationReason
        })
};
