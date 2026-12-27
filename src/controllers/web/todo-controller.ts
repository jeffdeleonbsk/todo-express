
import {Request, Response, Router} from "express"
import { requireWebAuth } from "../../express-modules/session";

const Controller  = {
    index: async (req: Request, res: Response) : Promise<void>=> {
        res.json({msg: "index"});
    },
    create: async (req: Request, res: Response) : Promise<void>=> {
        res.json({msg: "create"});
    }, 
    show: async (req: Request, res: Response) : Promise<void>=> {
        res.json({msg: "show", id: req.params.id});
    }, 
    edit: async (req: Request, res: Response) : Promise<void>=> {
        res.json({msg: "edit", id: req.params.id});
    },
    store: async (req: Request, res: Response) : Promise<void>=> {
        res.json({msg: "store"});
    },
    update: async (req: Request, res: Response) : Promise<void>=> {
        res.json({msg: "update", id: req.params.id});
    },
    destroy: async (req: Request, res: Response) : Promise<void>=> {
        res.json({msg: "edit", id: req.params.id});
    }
};

export const routes = (router:Router):void => {
    router.get("/todos", requireWebAuth, Controller.index);
    router.get("/todos/create", requireWebAuth, Controller.create);
    router.get("/todos/:id", requireWebAuth, Controller.show);
    router.get("/todos/:id/edit", requireWebAuth, Controller.edit);
    router.post("/todos", requireWebAuth, Controller.store);
    router.put("/todos/:id", requireWebAuth, Controller.update);
    router.delete("/todos/:id", requireWebAuth, Controller.destroy);
}
