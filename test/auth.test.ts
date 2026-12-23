import { describe, expect, it } from 'vitest';
import { UserRole } from '@prisma/client';
import { requireRole } from '../src/auth/context.js';

describe('authz', () => {
  it('allows matching roles', () => {
    expect(() =>
      requireRole({ userId: 'user_1', role: UserRole.SELLER, tenantId: 'local-tenant' }, [UserRole.SELLER, UserRole.ADMIN])
    ).not.toThrow();
  });

  it('rejects missing roles', () => {
    expect(() =>
      requireRole({ userId: 'user_1', role: UserRole.USER, tenantId: 'local-tenant' }, [UserRole.ADMIN])
    ).toThrow(/Forbidden/);
  });
});
