import type { NextFunction, Request, Response } from "express";
import type z from "zod";
import { ValidationError } from "../errors/validation-error.js";

export function validateBody(schema: z.ZodType) {
	return (req: Request, res: Response, next: NextFunction) => {
		const result = schema.safeParse(req.body);

		if (!result.success) {
			throw new ValidationError(result.error.issues);
		}

		res.locals.input = result.data;
		next();
	};
}
