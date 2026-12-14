import { AppError } from "../../shared/errors/app-error.js";
import { ConflictError } from "../../shared/errors/conflict-error.js";
import { generateAccessToken, type Payload } from "../../shared/lib/jwt.js";
import { hashPassword } from "../../shared/lib/password.js";
import type { UserRepositoryInterface } from "../users/users.repository.js";
import type { registerInput } from "./auth.schema.js";
import type { AuthResponse, UserResponse } from "./auth.types.js";

export interface AuthServiceInterface {
	registerUser(input: registerInput): Promise<AuthResponse>;
}

export class AuthService implements AuthServiceInterface {
	constructor(private userRepository: UserRepositoryInterface) {}

	registerUser = async (input: registerInput): Promise<AuthResponse> => {
		const existingUser = await this.userRepository.getByEmail(input.email);

		if (existingUser) {
			throw new ConflictError("A user with this email already exists");
		}

		const passwordHash = await hashPassword(input.password);
		const newInput = { ...input, password: passwordHash };

		const user = await this.userRepository.registerUser(newInput);

		if (!user) {
			throw new AppError("Failed to create user", 500);
		}

		const userResponse: UserResponse = {
			id: user.id,
			name: user.name,
			email: user.email,
			role: user.role,
			sellerStatus: user.sellerStatus,
		};

		const payload: Payload = {
			sub: userResponse.id,
			role: userResponse.role,
		};

		const token = generateAccessToken(payload);

		return {
			data: {
				accessToken: token,
				user: userResponse,
			},
		};
	};
}
