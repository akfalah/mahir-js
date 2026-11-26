import { ModuleDetail } from './components/module-detail';

export default async function Page({
  params,
}: {
  params: Promise<{ moduleSlug: string }>;
}) {
  const { moduleSlug } = await params;

  return <ModuleDetail slug={moduleSlug} />;
}
