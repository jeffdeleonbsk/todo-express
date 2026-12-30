
import { Request, Response, Router } from "express";
import { requireWebAuth } from "../../express-modules/session";
import { canDoAction, CreateTodoDTO, TodoDTO, todoService } from "../../modules/shared/todos";
import { handleRequest } from "../../modules/shared/utils/request-handler";
import { validateAddTodo } from "../../express-modules/validators/todo-validators";

const runTodoAction = async (
    req: Request,
    res: Response,
    action: (userId: string) => Promise<unknown>
): Promise<void> => {
    
    const encoded = encodeURIComponent(req.params.id as string);
    const result = await handleRequest<string, unknown>(action, req.session.userId!);
    if (!result.isSuccess) {
        res.redirect(`/todos?error=${encodeURIComponent(result.message)}&todoid=${encoded}`);
        return;
    }
    res.redirect(`/todos?todoid=${encoded}#todoarticle-${encoded}`);
};

const getComment = (req: Request): string =>
    typeof req.body.comment === "string" ? req.body.comment.trim() : "";

const Controller = {
    index: async (req: Request, res: Response): Promise<void> => {
        const service = todoService();
        if (!service) {
            throw new Error("Todo service is not configured.");
        }
        const userId = req.session.userId!;
        const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
        
        const todosWithComments = await service.getCommentsOfTodos(userId);
        const error = typeof req.query.error === "string" ? req.query.error : undefined;
        const todoId = typeof req.query.todoid === "string" ? req.query.todoid : undefined;
        const decodedTodoId = todoId ? decodeURIComponent(todoId) : undefined;
        console.log("DECODED TODO ID", decodedTodoId);
        console.log("todoid", todoId);
        res.render("todos/index", {
            layout: "layouts/auth",
            todos: todosWithComments,
            search,
            error,
            todoId: decodedTodoId,
            canDoAction
        });
    },
    create: async (_req: Request, res: Response): Promise<void> => {
        res.redirect("/todos#new-todo");
    },
    show: async (req: Request, res: Response): Promise<void> => {
        res.redirect(`/todos#${encodeURIComponent(req.params.id as string)}`);
    },
    edit: async (req: Request, res: Response): Promise<void> => {
        res.redirect(`/todos#${encodeURIComponent(req.params.id as string)}`);
    },
    store: async (req: Request, res: Response): Promise<void> => {
        const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
        const userId = req.session.userId!;

        const ret = await handleRequest<CreateTodoDTO, TodoDTO | undefined>(
                    todoService()!.addTodo, 
                    { creatorId: userId, title },
                    validateAddTodo
                );
        if (ret.isSuccess) {
            const encodedTodoId = encodeURIComponent(ret.result!.id);
            res.redirect(`/todos?todoid=${encodedTodoId}#todoarticle-${encodedTodoId}`);
            return;
        }
        const todosWithComments = await todoService()!.getCommentsOfTodos(userId);
        
        res.render("todos/index", {
            layout: "layouts/auth",
            todos: todosWithComments,
            search: "",
            error: ret.message,
            errors: ret.validationErrors,
            canDoAction
        });
           
    },
    update: async (req: Request, res: Response): Promise<void> => {
        const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
        if (!title) {
            res.redirect(`/todos?error=${encodeURIComponent("Enter a title for the todo.")}#${encodeURIComponent(req.params.id as string)}`);
            return;
        }
        await runTodoAction(req, res, (userId) =>
            todoService()!.updateTodo(userId, req.params.id as string, title)
        );
    },
    addComment: async (req: Request, res: Response): Promise<void> => {
        const content = getComment(req);
        if (!content) {
            res.redirect(`/todos?error=${encodeURIComponent("Enter a comment.")}#${encodeURIComponent(req.params.id as string)}`);
            return;
        }
        await runTodoAction(req, res, (userId) =>
            todoService()!.addComment({ userId, todoId: req.params.id as string, content })
        );
    },
    start: async (req: Request, res: Response): Promise<void> => {
        await runStatusAction(req, res, (service, userId, comment) =>
            service.startTodo(userId, req.params.id as string, comment)
        );
    },
    hold: async (req: Request, res: Response): Promise<void> => {
        await runStatusAction(req, res, (service, userId, comment) =>
            service.putTodoOnHold(userId, req.params.id as string, comment)
        );
    },
    complete: async (req: Request, res: Response): Promise<void> => {
        await runStatusAction(req, res, (service, userId, comment) =>
            service.completeTodo(userId, req.params.id as string, comment)
        );
    },
    cancel: async (req: Request, res: Response): Promise<void> => {
        await runStatusAction(req, res, (service, userId, comment) =>
            service.cancelTodo(userId, req.params.id as string, comment)
        );
    }
};

const runStatusAction = async (
    req: Request,
    res: Response,
    action: (
        service: NonNullable<ReturnType<typeof todoService>>,
        userId: string,
        comment: string
    ) => Promise<unknown>
): Promise<void> => {
    const comment = getComment(req);
    if (!comment) {
        res.redirect(`/todos?error=${encodeURIComponent("Enter a note for this status change.")}#${encodeURIComponent(req.params.id as string)}`);
        return;
    }
    const service = todoService();
    if (!service) {
        throw new Error("Todo service is not configured.");
    }
    await runTodoAction(req, res, (userId) => action(service, userId, comment));
};

export const routes = (router: Router): void => {
    router.get("/todos", requireWebAuth, Controller.index);
    router.get("/todos/create", requireWebAuth, Controller.create);
    router.get("/todos/:id", requireWebAuth, Controller.show);
    router.get("/todos/:id/edit", requireWebAuth, Controller.edit);
    router.post("/todos", requireWebAuth, Controller.store);
    router.put("/todos/:id", requireWebAuth, Controller.update);
    router.post("/todos/:id", requireWebAuth, Controller.update);
    router.post("/todos/:id/comments", requireWebAuth, Controller.addComment);
    router.post("/todos/:id/start", requireWebAuth, Controller.start);
    router.post("/todos/:id/hold", requireWebAuth, Controller.hold);
    router.post("/todos/:id/complete", requireWebAuth, Controller.complete);
    router.post("/todos/:id/cancel", requireWebAuth, Controller.cancel);
}
