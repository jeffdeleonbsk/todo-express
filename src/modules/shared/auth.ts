import { Pagination, SortDirection } from "./utils/common";

export type AuthService = {
    register: (user: CreateAuthUserDTO) => Promise<AuthUserDTO|undefined>;
    activateUser: (userName: string) => Promise<void>;
    deactivateUser: (userName: string) => Promise<void>;
    updatePassword: (input: UpdatePassDTO) => Promise<void>;
    getUser: (userId:string) => Promise<AuthUserDTO | undefined>;
    getUserByName: (userName:string) => Promise<AuthUserDTO | undefined>;
    getUsers: (queryDto: AuthUserQueryDTO) => Promise<AuthUserDTO[]>;
    login: (user: LoginDTO) => Promise<string|undefined>;    
} | null;

let authServiceInstance:AuthService = null;
export const setAuthService = (authService:AuthService) => {
    authServiceInstance = authService;
}
export const auth = ():AuthService => {
    return authServiceInstance;
}

export type AuthUser = {
    id:string;
    userName: string;
    password: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date | null;
};
export type CreateAuthUserDTO =  Omit<AuthUser, "id"|"isActive"|"createdAt"|"updatedAt"> & {
    confirmPassword: string;
};
export type UpdatePassDTO = Omit<AuthUser, "userName"|"isActive"|"createdAt"|"updatedAt"> & {
    oldPassword: string;
    confirmPassword: string;
}; 
export type AuthUserDTO = Omit<AuthUser, "password">;
export type LoginDTO = Omit<AuthUser, "id"|"isActive"|"createdAt"|"updatedAt">;

type AuthUserFilter = Omit<AuthUser, "password"|"id"> & {
    search?: string;
    ids?: string[];
};
type AuthUserSorting = {
    field: "userName" | "isActive" | "createdAt" | "updatedAt"; 
    direction: SortDirection   
}
export type AuthUserQueryDTO = {
    pagination?: Pagination;
    sorting?: AuthUserSorting;
    filter?: AuthUserFilter;
};
