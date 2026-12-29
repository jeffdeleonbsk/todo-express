
export type hashFn = (payload: string) => Promise<string>;
let hashFunction: hashFn | undefined;
export const sethashFunction = (func: hashFn): void => {
    hashFunction = func;
};
export const hash = async (payload: string): Promise<string> => {
    if (!hashFunction) {
        throw new Error("Hash function not set");
    }
    return await hashFunction(payload);
}   

export type compareFn = (payload: string, hashed: string) => Promise<boolean>;
let compareFunction: compareFn | undefined; 
export const setCompareFunction = (func: compareFn): void => {
    compareFunction = func;
}
export const compare = async(payload: string, hashed: string): Promise<boolean> => {
    if (!compareFunction) {
        throw new Error("Compare function not set");
    }   
    return await compareFunction(payload, hashed);
}