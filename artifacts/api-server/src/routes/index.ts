import { Router, type IRouter } from "express";
import healthRouter from "./health";
import generateRouter from "./generate";
import materialsRouter from "./materials";

const router: IRouter = Router();

router.use(healthRouter);
router.use(generateRouter);
router.use(materialsRouter);

export default router;
