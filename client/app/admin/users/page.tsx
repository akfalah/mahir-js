import { PublicHeader } from '@/components/shared/public-header';

import { UsersTable } from './components/users-table';

export default function Page() {
  return (
    <>
      <PublicHeader
        title='Users'
        description='Manage student and admin accounts.'
      />

      <UsersTable />
    </>
  );
}
