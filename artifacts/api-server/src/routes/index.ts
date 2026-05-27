/**
 * routes/index.ts — API Route Registry
 *
 *   /api/health           → health check
 *   /api/orders           → order CRUD + cancel
 *   /api/payments/*       → Razorpay create-order + verify
 *   /api/debug            → connectivity diagnostics
 */

import { Router, type IRouter } from "express";
import healthRouter from "./health";
import ordersRouter from "./orders";
import paymentsRouter from "./payments";
import debugRouter from "./debug";

const router: IRouter = Router();

router.use(healthRouter);
router.use(ordersRouter);
router.use(paymentsRouter);
router.use(debugRouter);

export default router;
