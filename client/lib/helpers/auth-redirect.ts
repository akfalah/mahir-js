import { Role } from '@/types';

export const getHomePath = (role: Role) =>
  role === 'ADMIN' ? '/admin' : '/modules';

// only same-site paths, never an auth page (open-redirect protection)
export function safeNext(value?: string | null) {
  if (!value || !value.startsWith('/')) return null;
  if (value.startsWith('//') || value.startsWith('/\\')) return null;
  if (value.startsWith('/sign-in') || value.startsWith('/sign-up')) return null;

  return value;
}
