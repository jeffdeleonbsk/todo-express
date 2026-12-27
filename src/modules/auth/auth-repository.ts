import {     
    AuthUserDTO,
    CreateAuthUserDTO,
} from "../shared/auth";

export type AuthRepository = {
    create: (inp:CreateAuthUserDTO) => Promise<AuthUserDTO|undefined>;
    updatePassword: (userId:string, newPass:string) => Promise<AuthUserDTO|undefined>;
    updateStatus: (userId:string, newStatus:boolean) => Promise<AuthUserDTO|undefined>;
    getPassword: (userId:string) => Promise<string|undefined>;
    getByUserName: (userName:string) => Promise<AuthUserDTO|undefined>;
    getByUserId: (userId:string) => Promise<AuthUserDTO|undefined>;
    getUsers: () => Promise<AuthUserDTO[]>;
}
let authRepositoryInstance:AuthRepository|undefined;

export const setAuthRepoInstance = (instance: AuthRepository) => {
    authRepositoryInstance = instance;
}
export const authRepo = ():AuthRepository|undefined => {
    return authRepositoryInstance;
}