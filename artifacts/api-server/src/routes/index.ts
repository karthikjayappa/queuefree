import { Router, type IRouter } from "express";
import healthRouter from "./health";
import statsRouter from "./stats";
import vendorsRouter from "./vendors";
import couponsRouter from "./coupons";
import ordersRouter from "./orders";
import vendorPortalRouter from "./vendor-portal";
import { seed } from "../lib/seed";

seed();

const router: IRouter = Router();

router.use(healthRouter);
router.use(statsRouter);
router.use(vendorsRouter);
router.use(couponsRouter);
router.use(ordersRouter);
router.use(vendorPortalRouter);

export default router;
