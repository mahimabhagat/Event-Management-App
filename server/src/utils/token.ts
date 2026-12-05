import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import type { AuthUser } from '../types/index.js';

export function signToken(user: AuthUser): string {
  return jwt.sign({ name: user.name, email: user.email, role: user.role }, config.jwtSecret, {
    subject: String(user.id),
    expiresIn: config.tokenTtl as jwt.SignOptions['expiresIn'],
  });
}

export function verifyToken(token: string): AuthUser | undefined {
  try {
    const payload = jwt.verify(token, config.jwtSecret) as jwt.JwtPayload;
    return { id: Number(payload.sub), name: payload.name, email: payload.email, role: payload.role };
  } catch {
    return undefined;
  }
}
