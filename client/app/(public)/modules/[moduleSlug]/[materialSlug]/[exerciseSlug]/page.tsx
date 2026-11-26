import { ExerciseDetail } from './components/exercise-detail';

export default async function Page({
  params,
}: {
  params: Promise<{
    materialSlug: string;
    exerciseSlug: string;
  }>;
}) {
  const { materialSlug, exerciseSlug } = await params;

  return (
    <ExerciseDetail
      materialSlug={materialSlug}
      exerciseSlug={exerciseSlug}
    />
  );
}
