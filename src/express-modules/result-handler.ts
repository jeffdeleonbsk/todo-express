import { Response } from "express";
import { Result } from "../modules/shared/utils/result";
import { appConfig } from "../config/app.config";

export type HandleResultParams<T> = {
    result: Result<T>;
    response: Response;
    successFn: (result:T) => void;
    validationFailedFn?: (message: string, validationErrors: unknown, resp: Response)=>void;
    domainFailedFn?: (message: string, resp: Response)=>void;
    authFailedFn?: (message: string, resp: Response)=>void;
    unknownFailureHandler?: (message: string, resp: Response)=>void;
};

const defaultAuthFailedFn = (message: string, response: Response):void => {
    response.redirect(`${appConfig.webLoginUrl}?err=${encodeURIComponent(message)}`);
}

export const handleResult = <T>(input:HandleResultParams<T>):void => {
    switch(input.result.code) {
        case Result.SUCCESS:
            return input.successFn(input.result.result);
        case Result.DOMAIN_FAILED:
            return input.domainFailedFn?.(input.result.message, input.response);
        case Result.VALIDATION_FAILED:
            return input.validationFailedFn?.(input.result.message, 
                input.result.validationErrors, input.response);
        case Result.AUTHORIZATION_FAILED:
            return (input.authFailedFn ?? defaultAuthFailedFn)(input.result.message, input.response);
        default: 
            return input.unknownFailureHandler?.(input.result.message, input.response);
    }
}