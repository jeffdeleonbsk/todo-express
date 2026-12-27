
import {Request, Response} from "express"

export const TestController  = {
    index: async (req: Request, res: Response) : Promise<void>=> {
        res.json({msg: "test-index"});
    } 
}