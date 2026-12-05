import type { NextFunction, Request, Response } from 'express';
import type { Role } from '../types/index.js';
import { forbidden, unauthorized } from '../utils/httpErrors.js';
import { verifyToken } from '../utils/token.js';

function userFromHeader(req: Request) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return undefined;
  return verifyToken(header.slice(7));
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  req.user = userFromHeader(req);
  next();
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  req.user = userFromHeader(req);
  if (!req.user) return next(unauthorized());
  next();
}

export function requireRole(role: Role) {
  return (req: Request, _res: Response, next: NextFunction) => {
    req.user = userFromHeader(req);
    if (!req.user) return next(unauthorized());
    if (req.user.role !== role) return next(forbidden(`Only ${role}s can do that`));
    next();
  };
}
