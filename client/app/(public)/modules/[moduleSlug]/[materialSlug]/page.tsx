import { MaterialDetail } from './components/material-detail';

export default async function Page({
  params,
}: {
  params: Promise<{ materialSlug: string }>;
}) {
  const { materialSlug } = await params;
  return <MaterialDetail slug={materialSlug} />;
}
