import { type Request, type Response, Router } from "express";
import logger from "../../shared/lib/logger.js";

const healthRouter = Router();

healthRouter.get("/health", (_req: Request, res: Response) => {
	logger.info("Slippin API is healthy");
	res.status(200).json({ message: "Slippin API is healthy" });
});

export { healthRouter };
