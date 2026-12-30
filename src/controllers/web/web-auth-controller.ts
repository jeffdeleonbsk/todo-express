import { NextFunction, Request, Response, Router } from "express";
import { auth, AuthUserDTO, CreateAuthUserDTO, LoginDTO } from "../../modules/shared/auth";
import { handleRequest } from "../../modules/shared/utils/request-handler";
import { validateLogin, validateRegister } from "../../express-modules/validators/auth-validators";

const AuthController  = {
    loginForm: async (req: Request, res: Response) : Promise<void>=> {
        res.render("auth/login", {
            layout: "layouts/auth",
            title: "Login"
        });
    },
    login: async (req: Request, res: Response) : Promise<void>=> {
        const {userName, password} = req.body;
        const ret = await handleRequest<LoginDTO, string|undefined>(
            auth()!.login, 
            {userName, password},
            validateLogin
        );

        if (ret.isSuccess){
            const url = req.session.redirectTo?
                decodeURIComponent(req.session.redirectTo):"/todos";
                    
            req.session.regenerate((err) => {
                if (err) {
                    res.redirect("/login?err=" + encodeURIComponent("Please try again"));
                    return;
                }
                req.session.userId = ret.result;
                req.session.save(()=>{
                    res.redirect(url);
                });
            });            
        } else {
            res.render("auth/login", {
                layout: "layouts/auth",
                title: "Login",
                fields: {userName, password},
                error: ret.message,
                errors: ret.validationErrors
            });
        }

    }, 
    registerForm: async (req: Request, res: Response) : Promise<void>=> {
        res.render("auth/register", {
            layout: "layouts/auth",
            title: "Register"
        });
    }, 
    register: async (req: Request, res: Response) : Promise<void>=> {
        const {userName, password, confirmPassword} = req.body;
        const ret = await handleRequest<CreateAuthUserDTO, AuthUserDTO|undefined>(
            auth()!.register, 
            {userName, password, confirmPassword},
            validateRegister
        );
        if (ret.isSuccess){ 
            res.redirect("/login");
            return;
        } else {
            res.render("auth/register", {
                layout: "layouts/auth",
                title: "Register",
                fields: {userName, password, confirmPassword},
                error: ret.message,
                errors: ret.validationErrors
            });
        }
    },
    logout: (req: Request, res: Response, next: NextFunction): void => {
        req.session.destroy((error) => {
            if (error) {
                next(error);
                return;
            }
            res.clearCookie("connect.sid");
            res.redirect("/");
        });
    }
}

export const routes = (router:Router):void => {
    router.get("/login", AuthController.loginForm);
    router.get("/register", AuthController.registerForm);

    router.post("/login", AuthController.login);
    router.post("/register", AuthController.register);
    router.post("/logout", AuthController.logout);
}
