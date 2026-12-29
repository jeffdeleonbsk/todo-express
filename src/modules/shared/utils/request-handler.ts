import { DomainError } from "./domain-error";
import { Result } from "./result";


export type requestHandler<T, U> = (input: T) => Promise<U>;


export type validationResult = {
    isValid: boolean;
    errors: unknown | undefined;
};

export type validateFn<T> = (input: T) => validationResult;
const findError = <T, U>(fn: validateFn<T>, input: T): Result<U> | null => {
    const parsed = fn(input);
    if (parsed.isValid) {
        return null;
    }
    return Result.validationFailed(parsed.errors, "Validation failed");
};




export const handleRequest = async <T, U>(fn: requestHandler<T, U>, input: T, validationFn?: validateFn<T>): Promise<Result<U>> => {
    try {
        if (validationFn) {
            const validationResult = findError<T, U>(validationFn, input);
            if (validationResult) {
                return validationResult;
            }
        }
        const result: U = await fn(input);
        return Result.Ok(result);
    } catch (err) {
        if (err instanceof DomainError) {
            return Result.domainFailed(err.message);
        }
        const er = err as Error;
        return Result.Exception([er.message], 0, er.message);
    }
};
