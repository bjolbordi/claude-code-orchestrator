/**
 * Generic Zod Validation Middleware — COPY TO EVERY PROJECT
 *
 * Usage in routes:
 *   router.post('/users', validate({ body: createUserSchema }), controller.create);
 *   router.get('/users', validate({ query: paginationSchema }), controller.list);
 *   router.get('/users/:id', validate({ params: idSchema }), controller.getById);
 */

import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';

interface ValidationSchemas {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}

export function validate(schemas: ValidationSchemas) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const errors: Array<{ field: string; message: string }> = [];

    // Validate body
    if (schemas.body) {
      const result = schemas.body.safeParse(req.body);
      if (!result.success) {
        for (const err of result.error.errors) {
          errors.push({
            field: err.path.join('.'),
            message: err.message,
          });
        }
      } else {
        req.body = result.data;
      }
    }

    // Validate query
    if (schemas.query) {
      const result = schemas.query.safeParse(req.query);
      if (!result.success) {
        for (const err of result.error.errors) {
          errors.push({
            field: `query.${err.path.join('.')}`,
            message: err.message,
          });
        }
      } else {
        req.query = result.data;
      }
    }

    // Validate params
    if (schemas.params) {
      const result = schemas.params.safeParse(req.params);
      if (!result.success) {
        for (const err of result.error.errors) {
          errors.push({
            field: `params.${err.path.join('.')}`,
            message: err.message,
          });
        }
      } else {
        req.params = result.data;
      }
    }

    // If any errors, return 400
    if (errors.length > 0) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid input',
          details: errors,
        },
      });
      return;
    }

    next();
  };
}
