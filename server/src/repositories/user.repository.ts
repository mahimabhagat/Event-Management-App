import { User } from '../models/index.js';
import type { AuthUser, Role } from '../types/index.js';

function toAuthUser(user: User): AuthUser {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export async function insertUser(user: { name: string; email: string; passwordHash: string; role: Role }) {
  return toAuthUser(await User.create(user));
}

// the only lookup that returns the password hash, it's needed for logging in
export function findUserByEmail(email: string) {
  return User.findOne({ where: { email: email.toLowerCase() } });
}

export async function findUserById(id: number): Promise<AuthUser | undefined> {
  const user = await User.findByPk(id);
  return user ? toAuthUser(user) : undefined;
}
