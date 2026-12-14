import type { Request, Response } from "express";
import type { registerInput } from "./auth.schema.js";
import type { AuthServiceInterface } from "./auth.service.js";
import type { AuthResponse } from "./auth.types.js";

export interface AuthControllerInterface {
	registerUser(req: Request, res: Response): Promise<Response>;
}

export class AuthController implements AuthControllerInterface {
	constructor(private authService: AuthServiceInterface) {}

	registerUser = async (_req: Request, res: Response): Promise<Response> => {
		const input: registerInput = res.locals.input;
		const authResponse: AuthResponse =
			await this.authService.registerUser(input);

		return res.status(201).json(authResponse);
	};
}
