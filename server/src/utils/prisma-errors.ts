import { Prisma } from '../../generated/prisma/client';

import { ResponseError } from '../errors/response.error';

const DUPLICATE_FIELDS = ['slug', 'order', 'email'];

// "users_email_key" -> ["users", "email", "key"]
function constraintParts(e: Prisma.PrismaClientKnownRequestError): string[] {
  const meta = e.meta as Record<string, any> | undefined;

  // driver adapter (your case): meta.driverAdapterError.cause.constraint.index
  const index: unknown = meta?.driverAdapterError?.cause?.constraint?.index;
  if (typeof index === 'string') return index.split('_');

  // classic engine: meta.target is string[] of column names
  const target: unknown = meta?.target;
  if (Array.isArray(target)) return target.map(String);
  if (typeof target === 'string') return target.split('_');

  return [];
}

// call inside a catch. A unique violation always becomes a 409, never a 500.
export function throwIfDuplicate(e: unknown, fallbackField?: string): void {
  if (
    !(e instanceof Prisma.PrismaClientKnownRequestError) ||
    e.code !== 'P2002'
  ) {
    return;
  }

  const parts = constraintParts(e);
  const field =
    DUPLICATE_FIELDS.find((f) => parts.includes(f)) ?? fallbackField;

  if (field) {
    throw new ResponseError(409, `${field} already exists`, {
      [field]: 'Already used',
    });
  }

  throw new ResponseError(409, 'Already exists');
}
