

export type generateUUID = () => string;
let generateFunction: generateUUID | undefined;
export const setGenerateUUIDFunction = (func: generateUUID): void => {
    generateFunction = func;
};
export const generateUUID = (): string => {
    if (!generateFunction)
        throw new Error("UUID generation function not set");   
    return generateFunction();
}