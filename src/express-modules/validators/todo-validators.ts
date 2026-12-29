import { z } from "zod";
import { validateFn } from "../../modules/shared/utils/request-handler";
import { CreateTodoDTO } from "../../modules/shared/todos";

const addTodoSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters long.").max(120, "Title must be 120 characters or fewer."),
  creatorId: z.string().uuid("Creator ID must be a valid UUID."),
});

export const validateAddTodo: validateFn<CreateTodoDTO> = (input: CreateTodoDTO) => {
  const result = addTodoSchema.safeParse(input);
  return {
    isValid: result.success,
    errors: result.success ? undefined : z.flattenError(result.error).fieldErrors,
  };
};