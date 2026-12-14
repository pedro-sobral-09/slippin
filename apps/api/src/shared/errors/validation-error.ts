import { AppError } from "./app-error.js";

export class ValidationError extends AppError {
	constructor(details?: unknown) {
		super("Validation error", 400, details);
	}
}
