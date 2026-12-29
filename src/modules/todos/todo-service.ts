
import {
    AddTodoCommentDTO,
    canDoAction,
    CreateTodoDTO,
    ITodoService,
    TodoComment,
    TodoDTO,
    TodoQueryDTO,
    TodoStatus,
    TodoWithCommentsDTO
} from "../shared/todos";
import { DomainError } from "../shared/utils/domain-error";
import { todoRepo, userLookup } from "./todo-repository";

const getRepository = () => {
    const repository = todoRepo();
    if (!repository) {
        throw new Error("Todo repository is not configured.");
    }
    return repository;
};

const requireUserToBeActive = async (userId: string): Promise<void> => {
    const user = await userLookup()!.getUserById(userId);
    if (!user) {
        throw new DomainError("User not authenticated.");
    }
    if (user!.isActive === false) {
        throw new DomainError("User disabled.");
    }
};

const requireTodo = async (userId: string, todoId: string): Promise<TodoDTO> => {
    const todo = await getRepository().getTodo(todoId);
    if (!todo) {
        throw new DomainError("Todo not found.");
    }
    if (todo.creatorId !== userId) {
        throw new DomainError("Todo does not belong to the user.");
    }
    await requireUserToBeActive(userId);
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
    userId: string,
    todoId: string,
    content: string,
    status: TodoStatus
): Promise<TodoDTO | undefined> => {
    const existing = await requireTodo(userId, todoId);
    if (!existing) {
        throw new DomainError("Todo not found.");
    }
    if (existing.creatorId !== userId) {
        throw new DomainError("Todo does not belong to the user.");
    }
    const updated = await getRepository().updateTodoStatus(todoId, status, content);
    return updated;
};

export const actualTodoService: ITodoService = {
    addTodo: async (todo: CreateTodoDTO): Promise<TodoDTO | undefined> => {
        await requireUserToBeActive(todo.creatorId);
        return getRepository().addTodo(todo);
    },
    addComment: async (comment: AddTodoCommentDTO): Promise<TodoComment | undefined> => {
        const todo = await requireTodo(comment.userId, comment.todoId);
        if (canDoAction(todo, "addComment") === false) {
            throw new DomainError("User is not allowed to add a comment to this todo.");
        }
        return getRepository().addComment(comment);
    },
    getTodo: async (userId: string, todoId: string): Promise<TodoDTO | undefined> => {
        return requireTodo(userId, todoId);
    },
    getTodos: async (userId: string, queryDto: TodoQueryDTO): Promise<TodoDTO[]> => {
        let results = await getRepository().getTodos(userId);
        if (queryDto.filter) {
            results = results.filter((todo) => matchesFilter(todo, queryDto.filter!));
        }
        if (queryDto.sorting) {
            const { field, direction } = queryDto.sorting;
            results.sort((left, right) =>
                compareTodos(left, right, field) * (direction === "asc" ? 1 : -1)
            );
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
    getComments: async (userId: string, todoId: string): Promise<TodoComment[]> => {
        await requireTodo(userId, todoId);
        return getRepository().getComments(todoId);
    },
    updateTodo: async (userId: string, todoId: string, title: string): Promise<TodoDTO | undefined> => {
        const todo = await requireTodo(userId, todoId);        
        if (canDoAction(todo, "update") === false) {
            throw new DomainError("Todo must be in 'Not Started' status to edit.");
        }
        const updated = await getRepository().updateTodo(todoId,  title);
        
        return updated;
    },
    startTodo: async (userId: string, todoId: string, comment: string): Promise<TodoDTO | undefined> => {
        const todo = await requireTodo(userId, todoId);
        if (canDoAction(todo, "start") === false) {
            throw new DomainError("Todo must be in 'Not Started' or 'On Hold' status to start.");
        }
        return transitionTodo(userId, todoId, comment, "Started");
    },
    putTodoOnHold: async (userId: string, todoId: string, comment: string): Promise<TodoDTO | undefined> =>{
        const todo = await requireTodo(userId, todoId);
        if (canDoAction(todo, "hold") === false) {
            throw new DomainError("Todo must be in 'Not Started' or 'Started' status to put on hold.");
        }
        return transitionTodo(userId, todoId, comment, "On Hold");
    },
    completeTodo: async (userId: string, todoId: string, comment: string): Promise<TodoDTO | undefined> =>{
        const todo = await requireTodo(userId, todoId);
        if (canDoAction(todo, "complete") === false) {
            throw new DomainError("Todo must be in 'Started' status to complete.");
        }
        return transitionTodo(userId, todoId, comment, "Completed");
    },
    cancelTodo: async (
        userId: string,
        todoId: string,
        comment: string
    ): Promise<TodoDTO | undefined> =>{
        const todo = await requireTodo(userId, todoId);
        if (canDoAction(todo, "cancel") === false) {
            throw new DomainError("Todo must be in 'Not Started', 'On Hold', or 'Started' status to cancel.");
        }
        return transitionTodo(userId, todoId, comment, "Cancelled");
    },
    getCommentsOfTodos: async (userId: string): Promise<TodoWithCommentsDTO[]> => {
        await requireUserToBeActive(userId);
        return getRepository().getCommentsOfTodos(userId);
    }
};
