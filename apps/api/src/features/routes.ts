import { Router } from "express";
import swaggerUI from "swagger-ui-express";
import { swaggerSpec } from "../config/swagger.js";
import { authRouter } from "./auth/auth.routes.js";
import { healthRouter } from "./health/health.routes.js";

const router = Router();

router.use("/docs", swaggerUI.serve, swaggerUI.setup(swaggerSpec));

router.use(healthRouter);
router.use("/auth", authRouter);

export { router };
