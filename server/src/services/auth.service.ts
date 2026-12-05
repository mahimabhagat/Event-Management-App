import bcrypt from 'bcryptjs';
import { pool } from '../db/pool.js';
import * as userRepo from '../repositories/user.repository.js';
import type { AuthUser } from '../types/index.js';
import { conflict, isUniqueViolation, unauthorized } from '../utils/httpErrors.js';
import { signToken } from '../utils/token.js';
import type { LoginInput, SignupInput } from '../validators/auth.validator.js';

const BCRYPT_ROUNDS = 10;

export async function signUp(input: SignupInput) {
  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);

  let user: AuthUser;
  try {
    user = await userRepo.insertUser(pool, { ...input, passwordHash });
  } catch (err) {
    if (isUniqueViolation(err)) {
      throw conflict('An account with that email already exists', { email: 'Already registered' });
    }
    throw err;
  }

  return { token: signToken(user), user };
}

export async function logIn({ email, password }: LoginInput) {
  const found = await userRepo.findUserByEmail(pool, email);
  const passwordOk = found && (await bcrypt.compare(password, found.password_hash));
  if (!found || !passwordOk) throw unauthorized('Wrong email or password');

  const user: AuthUser = { id: found.id, name: found.name, email: found.email, role: found.role };
  return { token: signToken(user), user };
}

export async function getCurrentUser(userId: number): Promise<AuthUser> {
  const user = await userRepo.findUserById(pool, userId);
  if (!user) throw unauthorized('Your session has expired, please log in again');
  return user;
}
