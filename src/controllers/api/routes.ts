import {Router} from "express"
import { TestController } from "./test-controller";
const router: Router = Router();


// todos 
router.get("/test", TestController.index);


export default router;