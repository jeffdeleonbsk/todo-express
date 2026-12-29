import { z } from "zod";
import { CreateAuthUserDTO, LoginDTO } from "../../modules/shared/auth";
import { validateFn } from "../../modules/shared/utils/request-handler";

const createLoginSchema = z.object({
  userName: z.string().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters long.").max(120, "Password must be 120 characters or fewer."),
});

export const validateLogin: validateFn<LoginDTO> = (input: LoginDTO) => {
  const result = createLoginSchema.safeParse(input);
  return {
    isValid: result.success,
    errors: result.success ? undefined : z.flattenError(result.error).fieldErrors,
  };
};

const createRegisterSchema = z.object({
  userName: z.string().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters long.").max(120, "Password must be 120 characters or fewer."),

  confirmPassword: z.string().min(6, "Confirm Password must be at least 6 characters long.").max(120, "Confirm Password must be 120 characters or fewer."),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match.",
});

export const validateRegister: validateFn<CreateAuthUserDTO> = (input: CreateAuthUserDTO) => {
  const result = createRegisterSchema.safeParse(input);
  return {
    isValid: result.success,
    errors: result.success ? undefined : z.flattenError(result.error).fieldErrors,
  };
};
