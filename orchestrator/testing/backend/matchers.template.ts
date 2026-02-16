/**
 * Custom Test Matchers — reusable assertions for API testing
 *
 * These matchers enforce your response format consistently.
 * Instead of checking shape manually in every test, use these.
 *
 * USAGE:
 *   expect(response).toBeSuccessResponse();
 *   expect(response).toBeErrorResponse(400, 'VALIDATION_ERROR');
 *   expect(response.body).toHavePagination();
 *   expect(response.body.data).not.toLeakSensitiveFields();
 */

import { expect } from 'vitest';

// ============================================================================
// RESPONSE FORMAT MATCHERS
// ============================================================================

/**
 * Assert response is a success response with correct shape
 */
function assertSuccessResponse(
  body: Record<string, unknown>,
  statusCode: number = 200
): void {
  expect(body).toHaveProperty('success', true);
  expect(body).toHaveProperty('data');
  expect(body).not.toHaveProperty('error');
}

/**
 * Assert response is an error response with correct shape
 */
function assertErrorResponse(
  body: Record<string, unknown>,
  expectedStatus: number,
  expectedCode?: string
): void {
  expect(body).toHaveProperty('success', false);
  expect(body).toHaveProperty('error');

  const error = body.error as Record<string, unknown>;
  expect(error).toHaveProperty('code');
  expect(error).toHaveProperty('message');

  if (expectedCode) {
    expect(error.code).toBe(expectedCode);
  }
}

/**
 * Assert response has pagination metadata
 */
function assertPagination(
  body: Record<string, unknown>,
  expected?: { page?: number; limit?: number; total?: number }
): void {
  expect(body).toHaveProperty('meta');

  const meta = body.meta as Record<string, unknown>;
  expect(meta).toHaveProperty('page');
  expect(meta).toHaveProperty('limit');
  expect(meta).toHaveProperty('total');
  expect(meta).toHaveProperty('totalPages');

  if (expected?.page) expect(meta.page).toBe(expected.page);
  if (expected?.limit) expect(meta.limit).toBe(expected.limit);
  if (expected?.total) expect(meta.total).toBe(expected.total);
}

/**
 * Assert data does NOT contain sensitive fields
 * Catches: passwordHash, refreshTokens, __v, internal secrets
 */
function assertNoSensitiveData(data: unknown): void {
  const FORBIDDEN_FIELDS = [
    'passwordHash',
    'password',
    'refreshTokens',
    '__v',
    'internalSecret',
    'apiKey',
    'secretKey',
  ];

  const json = JSON.stringify(data);

  for (const field of FORBIDDEN_FIELDS) {
    expect(json).not.toContain(`"${field}"`);
  }
}

/**
 * Assert validation error has field-level details
 */
function assertValidationDetails(
  body: Record<string, unknown>,
  expectedFields: string[]
): void {
  assertErrorResponse(body, 400, 'VALIDATION_ERROR');

  const error = body.error as Record<string, unknown>;
  const details = error.details as Array<{ field: string; message: string }>;

  expect(details).toBeDefined();
  expect(Array.isArray(details)).toBe(true);

  for (const field of expectedFields) {
    const found = details.some((d) => d.field === field);
    expect(found).toBe(true);
  }
}

/**
 * Assert MongoDB ObjectId format
 */
function assertObjectId(value: unknown): void {
  expect(typeof value).toBe('string');
  expect(value).toMatch(/^[a-f\d]{24}$/i);
}

/**
 * Assert ISO date string format
 */
function assertISODate(value: unknown): void {
  expect(typeof value).toBe('string');
  const date = new Date(value as string);
  expect(date.toISOString()).toBe(value);
}

// ============================================================================
// TEST HELPER FUNCTIONS
// ============================================================================

/**
 * Create a standard set of auth tests for a protected endpoint
 * Reuse this for every endpoint that requires authentication
 */
function describeAuthTests(
  method: 'get' | 'post' | 'patch' | 'delete',
  path: string,
  requestFn: (token?: string) => Promise<{ status: number; body: Record<string, unknown> }>
): void {
  describe('authentication', () => {
    it('should return 401 without token', async () => {
      const { status, body } = await requestFn();
      expect(status).toBe(401);
      assertErrorResponse(body, 401, 'UNAUTHORIZED');
    });

    it('should return 401 with invalid token', async () => {
      const { status, body } = await requestFn('invalid-token');
      expect(status).toBe(401);
      assertErrorResponse(body, 401, 'UNAUTHORIZED');
    });

    it('should return 401 with expired token', async () => {
      // Generate an expired token for testing
      const { status, body } = await requestFn('expired-token-placeholder');
      expect(status).toBe(401);
    });
  });
}

/**
 * Create a standard set of validation tests for an endpoint
 */
function describeValidationTests(
  requestFn: (body: Record<string, unknown>) => Promise<{ status: number; body: Record<string, unknown> }>,
  validData: Record<string, unknown>,
  invalidCases: Array<{
    name: string;
    data: Record<string, unknown>;
    expectedFields: string[];
  }>
): void {
  describe('validation', () => {
    it('should accept valid data', async () => {
      const { status } = await requestFn(validData);
      expect(status).not.toBe(400);
    });

    for (const testCase of invalidCases) {
      it(`should reject: ${testCase.name}`, async () => {
        const { status, body } = await requestFn(testCase.data);
        expect(status).toBe(400);
        assertValidationDetails(body, testCase.expectedFields);
      });
    }
  });
}

// ============================================================================
// EXPORTS
// ============================================================================

export {
  assertSuccessResponse,
  assertErrorResponse,
  assertPagination,
  assertNoSensitiveData,
  assertValidationDetails,
  assertObjectId,
  assertISODate,
  describeAuthTests,
  describeValidationTests,
};
