import { setAuthRepoInstance } from "../modules/auth/auth-repository";
import { actualAuthService } from "../modules/auth/auth-service";
import { prismaAuthRepo } from "../prisma/repositories/auth-repository";
import { setAuthService } from "../modules/shared/auth"
import { generateUUIDv7 } from "../express-modules/uuid-generator";
import { setGenerateUUIDFunction } from "../modules/shared/uuid-service";
import { sethashFunction, setCompareFunction } from "../modules/shared/hash-service";
import { bcryptHashFunction, bcryptCompareFunction } from "../express-modules/hash-service-impl";


export const buildAuth = () => {
    setAuthRepoInstance(prismaAuthRepo);
    setAuthService(actualAuthService);
    setGenerateUUIDFunction(generateUUIDv7);
    
    sethashFunction(bcryptHashFunction);
    setCompareFunction(bcryptCompareFunction);
}