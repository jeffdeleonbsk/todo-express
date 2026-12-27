import { Router } from "express"
import { routes as todoRoutes } from "./todo-controller"
import { routes as authRoutes } from "./web-auth-controller";

const router: Router = Router();
todoRoutes(router);
authRoutes(router);
export default router;