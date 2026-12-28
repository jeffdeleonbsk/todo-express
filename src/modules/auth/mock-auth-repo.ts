import { 
    AuthUser,
    AuthUserDTO,
    CreateAuthUserDTO
} from "../shared/auth";
import { AuthRepository } from "./auth-repository";
import { generateUUID } from "../shared/uuid-service";

let userList : AuthUser[] = [
    {id:"123", userName:"jeffdeleonbsk@gmail.com", password:"abc123", isActive:true, createdAt: new Date(), updatedAt: new Date()}
];


export const resetMockAuthRepo = ():void => {
    userList = [];
};
export const mockAuthRepo:AuthRepository = {

    create: async (user:CreateAuthUserDTO):Promise<AuthUserDTO|undefined> => {
        const userToAdd: AuthUser = {
            ...user,
            createdAt: new Date(),
            updatedAt: new Date(),
            isActive: true,
            id: generateUUID()
        };
        userList.push(userToAdd);
        const idx = userList.findIndex((user2:AuthUser) => user2.id === userToAdd.id);
        if (idx >= 0) {
            const { password: _passwordHash, ...safeUser }: AuthUser = userToAdd;
            return safeUser;
        }
    },
    updatePassword: async(userId:string, newPass:string):Promise<AuthUserDTO|undefined> => {
        const idx = userList.findIndex((user2:AuthUser) => user2.id === userId);
        if (idx < 0)
            return undefined;        
        userList[idx].password = newPass;
        userList[idx].updatedAt = new Date();
        const { password: _passwordHash, ...safeUser }: AuthUser = userList[idx];
        return safeUser;        
    },
    updateStatus: async(userId:string, newStatus:boolean):Promise<AuthUserDTO|undefined> => {
        const idx = userList.findIndex((user2:AuthUser) => user2.id === userId);
        if (idx < 0)
            return undefined;        
        userList[idx].isActive = newStatus;
        userList[idx].updatedAt = new Date();
        const { password: _passwordHash, ...safeUser }: AuthUser = userList[idx];
        return safeUser;   
    },
    getPassword: async (userId:string): Promise<string|undefined> =>{
        const idx = userList.findIndex((user2:AuthUser) => user2.id === userId);
        if (idx < 0)
            return undefined;  
        return userList[idx].password;
    },
    
    getByUserName: async(userName:string):Promise<AuthUserDTO|undefined> => {
        const idx = userList.findIndex((user2:AuthUser) => user2.userName === userName);
        if (idx < 0)
            return undefined;        
        const { password: _passwordHash, ...safeUser }: AuthUser = userList[idx];
        return safeUser;        
    },
    getByUserId: async(userId:string):Promise<AuthUserDTO|undefined> => {
        const idx = userList.findIndex((user2:AuthUser) => user2.id === userId);
        if (idx < 0)
            return undefined;        
        const { password: _passwordHash, ...safeUser }: AuthUser = userList[idx];
        return safeUser;  
    },
    getUsers: async():Promise<AuthUserDTO[]> => {
        const safeList: AuthUserDTO[] = userList.map( (user:AuthUser) => {
            const { password: _passwordHash, ...safeUser }: AuthUser = user;
            return safeUser;
        } );
        return safeList;  
    }
}
