import { and, type db } from "db";
import { ConflictError } from "../../shared/errors/conflict-error.js";
import type { registerInput } from "../auth/auth.schema.js";
import type { User } from "./users.types.js";

type Database = typeof db;

function isUniqueConstraintError(err: unknown): boolean {
	if (!err || typeof err !== "object") {
		return false;
	}

	const error = err as { code?: unknown; cause?: unknown };

	// PostgreSQL unique_violation
	if (error.code === "23505") {
		return true;
	}

	// Prisma classic unique constraint
	if (error.code === "P2002") {
		return true;
	}

	if ("cause" in error) {
		return isUniqueConstraintError(error.cause);
	}

	return false;
}

export interface UserRepositoryInterface {
	registerUser(input: registerInput): Promise<User | undefined>;
	getByEmail(email: string): Promise<User | undefined>;
}

export class PrismaUserRepository implements UserRepositoryInterface {
	constructor(private db: Database) {}

	registerUser = async (input: registerInput): Promise<User | undefined> => {
		try {
			return await this.db.orm.public.User.create({
				email: input.email,
				name: input.name,
				password: input.password,
			});
		} catch (err) {
			if (isUniqueConstraintError(err)) {
				throw new ConflictError("A user with this email already exists");
			}

			throw err;
		}
	};

	getByEmail = async (email: string): Promise<User | undefined> => {
		const user = await this.db.orm.public.User.where((u) =>
			and(u.email.eq(email), u.deletedAt.isNull()),
		).first();

		if (!user) {
			return undefined;
		}

		return user;
	};
}
