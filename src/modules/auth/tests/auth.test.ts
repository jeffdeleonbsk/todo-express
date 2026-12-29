import { describe, it, expect, beforeEach } from "@jest/globals";import { setAuthRepoInstance } from "../auth-repository";
import { mockAuthRepo, resetMockAuthRepo } from "../mock-auth-repo";
import { auth, setAuthService } from "../../shared/auth";
import { DomainError } from "../../shared/utils/domain-error";
import { actualAuthService } from "../auth-service";
import { setGenerateUUIDFunction } from "../../shared/uuid-service";
import { setCompareFunction, sethashFunction } from "../../shared/hash-service";

describe("auth module test", () => {
    let authId = 0;
    const firstUserName = "jeffdeleonbsk@gmail.com";
    const addFirstUser = async():Promise<string> => {
        const user = await auth()!.register({
                userName: firstUserName, 
                password:"password",
                confirmPassword: "password"
            });
        return user!.id;
    };
    beforeEach( () => {   
        resetMockAuthRepo(); 
        setAuthRepoInstance(mockAuthRepo);
        setAuthService(actualAuthService);
        setGenerateUUIDFunction(() => {
            return `todo-${++authId}`;
        });
        sethashFunction( async (input:string):Promise<string> => {
            return `hashed-${input}`;
        });
        setCompareFunction( async (input:string, hashed:string):Promise<boolean> => {
            return hashed === `hashed-${input}`;
        });
    });
    
    it("allows getting user by id", async () => {
        const userId:string = await addFirstUser();

        const user = await auth()!.getUser(userId!);
        expect(user).toBeDefined();
        expect(user!.isActive).toBe(true);
        expect(user!.userName).toBe(firstUserName);
    });
    it("allows getting user by username", async () => {
        const id = await addFirstUser();
        const user = await auth()!.getUserByName(firstUserName);
        expect(user).toBeDefined();
        expect(user!.isActive).toBe(true);
        expect(user!.userName).toBe(firstUserName);
        expect(user!.id).toBe(id);
    });
    it("throws exception when getting non existent user", async () => {
        await addFirstUser();
        await expect(auth()!.getUser("wrongid")).rejects.toThrow("User not found");
        await expect(auth()!.getUser("wrongid")).rejects.toThrow(DomainError);
        await expect(auth()!.getUserByName("nonexistent")).rejects.toThrow("User not found");
        await expect(auth()!.getUserByName("nonexistent")).rejects.toThrow(DomainError);
    });
    it("adds user properly", async () => {
        const user = await auth()!.register({
            userName: "jeffdeleonbsk2@gmail.com", 
            password:"password",
            confirmPassword: "password"
        });
        expect(user).toBeDefined();
        expect(user!.isActive).toBe(true);        
    });
    it("rejects adding existing userName", async () => {
        await addFirstUser();
        const userToAdd = {
            userName: firstUserName, 
            password:"password",
            confirmPassword: "password"
        };
        await expect(auth()!.register(userToAdd)).rejects.toThrow("Already exists.");
        await expect(auth()!.register(userToAdd)).rejects.toThrow(DomainError);
    });
    
    it("rejects adding with wrong confirmPassword", async () => {
        const wrongInput = {
                userName: "jeffdeleonbsk2@gmail.com", 
                password:"password",
                confirmPassword: "password1"
        };
        await expect(auth()!.register(wrongInput)).rejects.toThrow("passwords must match");
        await expect(auth()!.register(wrongInput)).rejects.toThrow(DomainError);
    });

    it("allows valid login", async () => {
        await addFirstUser();
        const userId = await auth()!.login({
            userName: firstUserName, 
            password: "password"
        });
        expect(userId).toBeDefined();
    });

    it("does not allow invalid login", async () => {
        await addFirstUser();
        const user = await auth()!.getUserByName(firstUserName);
        expect(user).toBeDefined();
        expect(user!.isActive).toBe(true);
        expect(user!.userName).toBe(firstUserName);

        const wrongInput = {
            userName: firstUserName, 
            password: "wrong"
        };
        await expect(auth()!.login(wrongInput)).rejects.toThrow("Login Error");
        await expect(auth()!.login(wrongInput)).rejects.toThrow(DomainError);

    });
    it("does not allow login for inactive users", async () => {
        await addFirstUser();
        await auth()!.deactivateUser(firstUserName);

        const user = await auth()!.getUserByName(firstUserName);
        expect(user).toBeDefined();
        expect(user!.isActive).toBe(false);
        expect(user!.userName).toBe(firstUserName);

        const validLogin = {
            userName: firstUserName, 
            password: "password"
        };
        
        await expect(auth()!.login(validLogin)).rejects.toThrow("Login Error");
        await expect(auth()!.login(validLogin)).rejects.toThrow(DomainError);

        await auth()!.activateUser(firstUserName);
        const user2 = await auth()!.getUserByName(firstUserName);
        expect(user2).toBeDefined();
        expect(user2!.isActive).toBe(true);
        expect(user2!.userName).toBe(firstUserName);
    });

  
});