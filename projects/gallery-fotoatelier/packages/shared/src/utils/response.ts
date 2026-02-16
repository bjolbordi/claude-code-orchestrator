/**
 * Response Helpers — Consistent response format across all endpoints
 *
 * USAGE:
 *   sendSuccess(res, userData);
 *   sendSuccess(res, users, { page: 1, limit: 20, total: 100 });
 *   sendCreated(res, newUser);
 *   sendNoContent(res);
 */

import { Response } from 'express';

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages?: number;
}

/**
 * Success response (200)
 */
export function sendSuccess<T>(
  res: Response,
  data: T,
  meta?: PaginationMeta
): void {
  const response: {
    success: true;
    data: T;
    meta?: PaginationMeta;
  } = {
    success: true,
    data,
  };

  if (meta) {
    response.meta = {
      ...meta,
      totalPages: meta.totalPages ?? Math.ceil(meta.total / meta.limit),
    };
  }

  res.status(200).json(response);
}

/**
 * Created response (201)
 */
export function sendCreated<T>(res: Response, data: T): void {
  res.status(201).json({
    success: true,
    data,
  });
}

/**
 * No content response (204) — for deletes, updates with no return data
 */
export function sendNoContent(res: Response): void {
  res.status(204).send();
}

/**
 * Calculate pagination metadata from query params
 */
export function getPaginationParams(query: {
  page?: number;
  limit?: number;
}): { skip: number; limit: number; page: number } {
  const page = Math.max(1, query.page ?? 1);
  const limit = Math.min(100, Math.max(1, query.limit ?? 20));
  const skip = (page - 1) * limit;

  return { skip, limit, page };
}
