import { setAuthRepoInstance } from "./modules/auth/auth-repository";
import { actualAuthService } from "./modules/auth/auth-service";
import { mockAuthRepo } from "./modules/auth/mock-auth-repo";
import { setAuthService } from "./modules/shared/auth"


export const buildApp = () => {
    setAuthRepoInstance(mockAuthRepo);
    setAuthService(actualAuthService);
}