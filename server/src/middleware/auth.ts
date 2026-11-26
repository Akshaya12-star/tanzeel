import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export type Role = 'REQUESTER'|'AREA_OWNER'|'SAFETY_OFFICER'|'ADMIN';
export type AuthRequest = Request & { user?: { id: string; role: Role } };

export function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return res.status(401).json({ success:false, error:{ code:'UNAUTHENTICATED', message:'Authentication required' } });
  try {
    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET || 'dev-secret-change-me') as { id:string; role:Role };
    req.user = payload;
    next();
  } catch {
    res.status(401).json({ success:false, error:{ code:'UNAUTHENTICATED', message:'Invalid or expired token' } });
  }
}

export function requireRole(...roles: Role[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ success:false, error:{ code:'FORBIDDEN', message:'You do not have permission for this action' } });
    next();
  };
}
