import type { ColumnType } from "kysely";
export type Generated<T> = T extends ColumnType<infer S, infer I, infer U>
  ? ColumnType<S, I | undefined, U>
  : ColumnType<T, T | undefined, T>;
export type Timestamp = ColumnType<Date, Date | string, Date | string>;

export type ActionModule = {
    module: string;
    action: string;
    isActive: Generated<number>;
};
export type FeatureModule = {
    code: string;
    isActive: Generated<number>;
};
export type Permission = {
    module: string;
    action: string;
    role: string;
    isAllowed: number;
};
export type Role = {
    code: string;
    isActive: Generated<number>;
};
export type Todo = {
    id: string;
    creatorId: string;
    title: string;
    status: Generated<string>;
    createdAt: Generated<string>;
    startedAt: string | null;
    completedAt: string | null;
    cancelledAt: string | null;
    cancellationReason: string | null;
};
export type TodoComment = {
    id: string;
    todoId: string;
    userId: string;
    content: string;
    createdAt: Generated<string>;
    changedStatus: Generated<number>;
    changedStatusTo: string | null;
};
export type User = {
    id: string;
    userName: string;
    password: string;
    isActive: Generated<number>;
    createdAt: Generated<string>;
    updatedAt: string;
};
export type UserRole = {
    userId: string;
    role: string;
};
export type DB = {
    ActionModule: ActionModule;
    Module: FeatureModule;
    Permission: Permission;
    Role: Role;
    Todo: Todo;
    TodoComment: TodoComment;
    User: User;
    UserRole: UserRole;
};
