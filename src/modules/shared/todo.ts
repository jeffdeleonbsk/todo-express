import { Pagination, SortDirection } from "./utils/common";

export interface ITodoService {
    addRodo(todo: CreateTodoDTO): Promise<TodoDTO | undefined>;
    
}
type TodoDTO = {
    id:string;
    creatorId:string;
    title: string;    
    status: "Not Started" | "Started" | "Completed" | "Cancelled";
    createdAt: Date;
    startedAt: Date | undefined;
    completedAt: Date | undefined;
    cancelledAt: Date | undefined;
    cancellationReason: string | undefined;
};
export type CreateTodoDTO = {
    id:string;
    creatorId:string;
    title: string;    
};
type TodoFilter = Omit<TodoDTO, "id"> & {
    search?: string;
    ids?: string[];
};
type TodoSorting = {
    field: "title" | "isCompleted"; 
    direction: SortDirection   
}
export type TodoQueryDTO = {
    pagination?: Pagination;
    sorting?: TodoSorting;
    filter?: TodoFilter;
};
