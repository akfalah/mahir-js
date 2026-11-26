import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

type Props = {
  total: number;
  completed: number;
  remaining: number;
  percentage: number;
};

function StatRow({ label, value }: { label: string; value?: number }) {
  return (
    <div className='flex items-center justify-between text-xs font-medium'>
      <span>{label}</span>
      <span>{value !== undefined ? value : '–'}</span>
    </div>
  );
}

export function ModuleStatCard({
  total,
  completed,
  remaining,
  percentage,
}: Props) {
  const stats = [
    { label: 'Total', value: total },
    { label: 'Completed', value: completed },
    { label: 'Remaining', value: remaining },
  ];

  return (
    <Card className='relative overflow-hidden py-6 gap-y-6'>
      <CardHeader className='px-6'>
        <CardTitle className='text-2xl font-semibold'>Module Stats</CardTitle>
      </CardHeader>

      <CardContent className='px-6 flex flex-col gap-y-6'>
        <div className='flex flex-col gap-y-3'>
          {stats.map(({ label, value }) => (
            <StatRow
              key={label}
              label={label}
              value={value}
            />
          ))}
        </div>

        <div className='flex flex-col gap-y-3'>
          <div className='flex items-center justify-between text-xs font-medium'>
            <span className='text-xs font-normal'>Module Progress</span>
            <span className='text-sm font-medium text-primary'>
              {percentage}%
            </span>
          </div>

          <Progress value={percentage} />
        </div>
      </CardContent>
    </Card>
  );
}
