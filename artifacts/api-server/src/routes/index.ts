import { Router, type IRouter } from "express";
import healthRouter from "./health";
import toolsRouter from "./tools";
import convertRouter from "./convert";

const router: IRouter = Router();

router.use(healthRouter);
router.use(toolsRouter);
router.use(convertRouter);

export default router;
