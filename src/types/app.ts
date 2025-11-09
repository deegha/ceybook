import { RequestHandler } from 'express';
type HttpMethod = 'get' | 'post' | 'put' | 'delete' | 'patch';

interface RequestWithFiles extends Request {
  files?: Express.Multer.File[];
}

export interface Route {
  path: string;
  method: HttpMethod;
  middlewares?: RequestHandler[];
  handler: RequestHandler;
}
