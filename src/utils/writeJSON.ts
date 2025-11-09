import { Response } from 'express';

export function writeJSON<T>(res: Response, status: number, data: T) {
  if (status > 201) {
    return res.status(status).send({
      error: true,
      data,
    });
  }
  return res.status(status).send({
    error: false,
    data,
  });
}
