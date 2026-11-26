import { RoleOnly } from '@/components/shared/role-only';

export function StudentOnly({
  children,
  fallback,
}: {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  return (
    <RoleOnly
      role='STUDENT'
      fallback={fallback}
    >
      {children}
    </RoleOnly>
  );
}
