import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class JsonErrorMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    // Handle JSON parsing errors
    if (req.headers['content-type'] === 'application/json') {
      const originalSend = res.send;
      res.send = function (body) {
        if (typeof body === 'string') {
          try {
            JSON.parse(body);
          } catch (e) {
            return originalSend.call(this, {
              statusCode: 400,
              message: 'Invalid JSON format',
              error: 'Bad Request',
            });
          }
        }
        return originalSend.call(this, body);
      };
    }
    next();
  }
}
