import { Request, Response, NextFunction } from 'express';
import { redis } from '../config/database';

const RATE_LIMIT_WINDOW = 60; // 1 minuto
const MAX_REQUESTS = 100; // máximo 100 requests por minuto

export const rateLimiter = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const clientIP = req.ip || req.connection.remoteAddress || 'unknown';
    const key = `rate_limit:${clientIP}`;
    
    const current = await redis.get(key);
    
    if (current === null) {
      await redis.setEx(key, RATE_LIMIT_WINDOW, '1');
      return next();
    }
    
    const requests = parseInt(current);
    
    if (requests >= MAX_REQUESTS) {
      return res.status(429).json({
        error: 'Demasiadas solicitudes. Intenta de nuevo en un minuto.'
      });
    }
    
    await redis.incr(key);
    next();
  } catch (error) {
    // Si Redis falla, permitir la request
    console.error('Rate limiter error:', error);
    next();
  }
};