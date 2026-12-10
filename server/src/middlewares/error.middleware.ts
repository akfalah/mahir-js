import { Request, Response, NextFunction } from 'express';

import { ZodError } from 'zod';

import { ResponseError } from '../errors/response.error';

export async function errorMiddleware(
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (error instanceof ZodError) {
    const errors: Record<string, string> = {};

    for (const issue of error.issues) {
      const field = issue.path.join('');

      // keep the first message per field
      if (field && !(field in errors)) errors[field] = issue.message;
    }

    res.status(400).json({
      message: 'Validation failed',
      errors,
    });
  }

  if (error instanceof ResponseError) {
    res.status(error.status).json({
      message: error.message,
      ...(error.errors && { errors: error.errors }),
    });
  }

  res.status(500).json({ message: 'Internal server error' });
}
