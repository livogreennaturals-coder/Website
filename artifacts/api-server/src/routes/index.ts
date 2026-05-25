/**
 * routes/index.ts — API Route Registry
 *
 * Central file that registers all API route modules with the Express app.
 * Every new route file must be imported and added here.
 *
 * Registered routes:
 *   /api/health    → health check (returns 200 OK)
 *   /api/orders    → order management (POST to place order, GET to list orders)
 */

import { Router, type IRouter } from "express";
import healthRouter from "./health";
import ordersRouter from "./orders";
import debugRouter from "./debug";

const router: IRouter = Router();

router.use(healthRouter);
router.use(ordersRouter);
router.use(debugRouter);

export default router;
