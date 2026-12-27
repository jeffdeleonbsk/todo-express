import { DomainError } from "./domain-error";
import { Result } from "./result";

export type Pagination = {
    page: number;
    pageSize: number;
};
export type SortDirection = "asc" | "desc";

export type requestHandler<T, U> =  (input:T) => Promise<U>;

export const handleRequest 
= async <T,U>(fn:requestHandler<T,U>, input:T) : Promise<Result<U>> => {
    try {
        const result:U = await fn(input);
        return Result.Ok(result);
    }catch(err) {
        if (err instanceof DomainError) {
            return Result.domainFailed(err.message);
        }
        const er = err as Error;
        return Result.Exception( [er.message], 0, er.message)
    }
}