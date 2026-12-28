import { hashFn } from "../modules/shared/hash-service";
import bcrypt from "bcrypt";

const SALT_ROUNDS = 12;
const MAX_PASSWORD_BYTES = 72;

export const bcryptHashFunction:hashFn = async (plainPassword: string): Promise<string> => {
    if (Buffer.byteLength(plainPassword, "utf8") > MAX_PASSWORD_BYTES) {
        throw new Error("Password must not exceed 72 bytes.");
    }
    return await bcrypt.hash(plainPassword, SALT_ROUNDS);
}
export const bcryptCompareFunction = async (plainPassword: string, hashedPassword: string): Promise<boolean> => {
    if (Buffer.byteLength(plainPassword, "utf8") > MAX_PASSWORD_BYTES) {
        throw new Error("Password must not exceed 72 bytes.");
    }   
    return await bcrypt.compare(plainPassword, hashedPassword);
}   