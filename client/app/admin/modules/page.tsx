import { PublicHeader } from '@/components/shared/public-header';

import { ModulesTable } from './components/modules-table';

export default function Page() {
  return (
    <>
      <PublicHeader
        title='Modules'
        description='Manage the learning modules and their order.'
      />

      <ModulesTable />
    </>
  );
}
