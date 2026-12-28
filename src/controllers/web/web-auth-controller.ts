import {Request, Response, Router} from "express"
import { auth, AuthUserDTO, CreateAuthUserDTO, LoginDTO } from "../../modules/shared/auth";
import { handleRequest } from "../../modules/shared/utils/requestHandler";

const AuthController  = {
    loginForm: async (req: Request, res: Response) : Promise<void>=> {
        const error = req.query.err?decodeURIComponent(req.query.err as string):null
        res.render("auth/login", {
            layout: "layouts/auth",
            title: "Login",
            error:error
        });
    },
    login: async (req: Request, res: Response) : Promise<void>=> {
        const {email, password} = req.body;
        const ret = await handleRequest<LoginDTO, string|undefined>(auth()!.login, {userName:email, password});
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
                error:ret.message
            });
        }

    }, 
    registerForm: async (req: Request, res: Response) : Promise<void>=> {
        const error = req.query.err?decodeURIComponent(req.query.err as string):null
        res.render("auth/register", {
            layout: "layouts/auth",
            title: "Register",
            error
        });

    }, 
    register: async (req: Request, res: Response) : Promise<void>=> {
        const {email, password, confirmPassword} = req.body;
        const ret = await handleRequest<CreateAuthUserDTO, AuthUserDTO|undefined>(
            auth()!.register, {userName:email, password, confirmPassword});
        if (ret.isSuccess){ 
            res.redirect("/login");
            return;
        } else {
            res.render("auth/register", {
                layout: "layouts/auth",
                title: "Register",
                error: ret.message
            });
        }        
    } 
}

export const routes = (router:Router):void => {
    router.get("/login", AuthController.loginForm);
    router.get("/register", AuthController.registerForm);

    router.post("/login", AuthController.login);
    router.post("/register", AuthController.register);
}
