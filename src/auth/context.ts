import { UserRole } from '@prisma/client';
import { prisma } from '../db.js';

export type AuthContext = {
  userId: string;
  role: UserRole;
  tenantId: string;
};

const roles = new Set<string>(Object.values(UserRole));

function parseRole(value: string | undefined, fallback: UserRole): UserRole {
  if (value && roles.has(value)) return value as UserRole;
  return fallback;
}

export async function getAuthContext(): Promise<AuthContext> {
  const tenantId = process.env.DEFAULT_TENANT_ID ?? 'local-tenant';
  const configuredUserId = process.env.DEFAULT_USER_ID?.trim();

  if (configuredUserId) {
    return {
      userId: configuredUserId,
      role: parseRole(process.env.DEFAULT_USER_ROLE, UserRole.SELLER),
      tenantId
    };
  }

  const fallbackUser =
    (await prisma.user.findFirst({
      where: { role: UserRole.SELLER },
      orderBy: { createdAt: 'asc' }
    })) ??
    (await prisma.user.findFirst({
      where: { role: UserRole.ADMIN },
      orderBy: { createdAt: 'asc' }
    }));

  if (!fallbackUser) {
    throw new Error('DEFAULT_USER_ID is required for auth context. Seed the database or set DEFAULT_USER_ID.');
  }

  return {
    userId: fallbackUser.id,
    role: parseRole(process.env.DEFAULT_USER_ROLE, fallbackUser.role),
    tenantId
  };
}

export function requireRole(auth: AuthContext, allowed: UserRole[]) {
  if (!allowed.includes(auth.role)) {
    throw new Error(`Forbidden: requires role in [${allowed.join(', ')}]`);
  }
}
