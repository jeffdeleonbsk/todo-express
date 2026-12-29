import { 
    AuthService,
    AuthUserDTO,
    AuthUserQueryDTO,
    CreateAuthUserDTO,
    LoginDTO,
    UpdatePassDTO
} from "../shared/auth";
import { DomainError } from "../shared/utils/domain-error";
import { authRepo } from "./auth-repository";
import { hash, compare } from "../shared/hash-service";
export const actualAuthService: AuthService = {

    register: async(user: CreateAuthUserDTO) : Promise<AuthUserDTO|undefined> => {
        if (user.confirmPassword != user.password) {
            throw new DomainError("passwords must match.");
        }
        const existing = await authRepo()?.getByUserName(user.userName);
        if (existing)
            throw new DomainError("Already exists.");
        const toAdd = {
            ...user,
            password: await hash(user.password)
        };
        return await authRepo()?.create(toAdd);
    },
    activateUser: async(userName: string) : Promise<void> => {
        const existing = await authRepo()?.getByUserName(userName);
        if (!existing)
            throw new DomainError("User not found.");
        if (existing.isActive == true) 
            return;
        await authRepo()?.updateStatus(existing.id, true);
    },
    deactivateUser: async(userName: string) : Promise<void> => {
        const existing = await authRepo()?.getByUserName(userName);
        if (!existing)
            throw new DomainError("User not found.");
        if (existing.isActive == false) 
            return;
        await authRepo()?.updateStatus(existing.id, false);
    },
    
    updatePassword: async(input: UpdatePassDTO) : Promise<void> => {
        const user = await authRepo()?.getByUserId(input.id);
        if (!user)
            throw new DomainError("User not found.");
        const password = await authRepo()!.getPassword(user.id);
        
        if (await compare(input.oldPassword, password!) != true)
            throw new DomainError("wrong password");
        if (input.password != input.confirmPassword)
            throw new DomainError("Passwords must match");

        await authRepo()?.updatePassword(user.id, await hash(input.password));
    },
    getUser: async(userId:string) : Promise<AuthUserDTO | undefined> => {
        const user = await authRepo()?.getByUserId(userId);
        if (!user)
            throw new DomainError("User not found.");
        return user;
    },
    getUserByName: async(userName:string) : Promise<AuthUserDTO | undefined> => {
        const user = await authRepo()?.getByUserName(userName);
        if (!user)
            throw new DomainError("User not found.");
        return user;
    },
    getUsers: async(queryDto: AuthUserQueryDTO) : Promise<AuthUserDTO[]> => {
        console.log(queryDto);
        const users = await authRepo()?.getUsers();
        if (users)
            return users;
        return [];
    },
    login: async(input: LoginDTO) : Promise<string> => {
        const user = await authRepo()?.getByUserName(input.userName);
        if (!user)
            throw new DomainError("Login Error.");
        if (user.isActive == false)
            throw new DomainError("Login Error.");
        
        const password = await authRepo()!.getPassword(user.id);
        if (await compare(input.password, password!) != true)
            throw new DomainError("Login Error.");
        return user.id;
    }  
};