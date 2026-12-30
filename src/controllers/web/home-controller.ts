import { Request, Response, Router } from "express";

const HomeController = {
    index: async (req: Request, res: Response): Promise<void> => {
        res.render("home/index", {
            layout: "layouts/auth",
            title: "Todos — a calmer way to get things done",
            isAuthenticated: Boolean(req.session.userId)
        });
    }
};

export const routes = (router: Router): void => {
    router.get("/", HomeController.index);
};
