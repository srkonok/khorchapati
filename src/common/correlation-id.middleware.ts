import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class CorrelationIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const correlationId = req.header('x-correlation-id') || uuidv4();
    
    // Add to request object for use in logs/interceptors
    req['correlationId'] = correlationId;
    
    // Add to response headers
    res.setHeader('x-correlation-id', correlationId);
    
    next();
  }
}
