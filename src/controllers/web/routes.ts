import { Router } from "express"
import { routes as todoRoutes } from "./todo-controller"
import { routes as authRoutes } from "./web-auth-controller";
import { routes as homeRoutes } from "./home-controller";

const router: Router = Router();
homeRoutes(router);
todoRoutes(router);
authRoutes(router);
export default router;