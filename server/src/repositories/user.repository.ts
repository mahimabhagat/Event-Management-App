import type { Queryable } from '../db/pool.js';
import type { AuthUser, Role } from '../types/index.js';

export interface UserWithPassword extends AuthUser {
  password_hash: string;
}

export async function insertUser(
  db: Queryable,
  user: { name: string; email: string; passwordHash: string; role: Role },
): Promise<AuthUser> {
  const { rows } = await db.query<AuthUser>(
    `insert into users (name, email, password_hash, role)
     values ($1, $2, $3, $4)
     returning id, name, email, role`,
    [user.name, user.email, user.passwordHash, user.role],
  );
  return rows[0];
}

export async function findUserByEmail(db: Queryable, email: string): Promise<UserWithPassword | undefined> {
  const { rows } = await db.query<UserWithPassword>(
    'select id, name, email, role, password_hash from users where lower(email) = lower($1)',
    [email],
  );
  return rows[0];
}

export async function findUserById(db: Queryable, id: number): Promise<AuthUser | undefined> {
  const { rows } = await db.query<AuthUser>('select id, name, email, role from users where id = $1', [id]);
  return rows[0];
}
