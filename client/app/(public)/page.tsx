import Link from 'next/link';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

import { LandingpageActions } from './components/landingpage-actions';

import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Code2,
  Sparkles,
} from 'lucide-react';

const learningSteps = [
  {
    title: 'Read',
    description:
      'Start with short materials that explain one JavaScript concept at a time.',
    icon: BookOpen,
  },
  {
    title: 'Practice',
    description:
      'Write JavaScript code directly in the browser using a guided editor.',
    icon: Code2,
  },
  {
    title: 'Test',
    description:
      'Run test cases, see which ones pass or fail, then improve your code.',
    icon: CheckCircle2,
  },
];

const ctaHighlights = [
  'Beginner-friendly materials',
  'Practice with code editor',
  'Clear test feedback',
];

export default function Page() {
  return (
    <>
      <section className='relative isolate bg-background overflow-hidden'>
        <div className='absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,var(--primary),transparent_40%)] opacity-20' />

        <div className='container mx-auto py-20 md:py-28 px-4 lg:px-16'>
          <div className='mx-auto max-w-4xl flex flex-col items-center gap-y-8 text-center'>
            <h1 className='text-4xl md:text-6xl font-bold tracking-tight'>
              Learn JavaScript by testing your code step by step.
            </h1>

            <p className='mx-auto max-w-2xl text-base md:text-lg leading-relaxed text-muted-foreground'>
              MahirJS helps beginners learn basic concepts of JavaScript through
              short materials, guided coding challenges, and clear test
              feedback.
            </p>

            <LandingpageActions />
          </div>
        </div>
      </section>

      <Separator />

      <section className='container mx-auto py-14 md:py-16 px-4 lg:px-16 flex flex-col gap-y-8'>
        <div className='mx-auto max-w-2xl flex flex-col items-center gap-y-4 text-center'>
          <Badge variant={'outline'}>How it works</Badge>

          <h2 className='text-2xl md:text-3xl font-bold tracking-tight'>
            A Simple Learning Flow For Beginners
          </h2>

          <p className='text-xs md:text-sm text-muted-foreground'>
            You do not need to guess what to do next. Each step guides you from
            reading, practicing, testing, and improving.
          </p>
        </div>

        <div className='grid gap-5 md:grid-cols-3'>
          {learningSteps.map((step) => {
            const Icon = step.icon;

            return (
              <Card key={step.title}>
                <CardContent className='px-4 flex flex-row md:flex-col gap-4'>
                  <div className='shrink-0 size-10 md:size-12 flex items-center justify-center bg-blue-100 rounded-lg'>
                    <Icon className='size-4 md:size-6 text-blue-500' />
                  </div>

                  <div className='flex flex-col gap-y-2'>
                    <h3 className='md:text-lg font-bold'>{step.title}</h3>

                    <p className='text-xs md:text-sm leading-relaxed text-muted-foreground'>
                      {step.description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <Separator />

      <section className='container mx-auto py-14 md:py-16 px-4 lg:px-16'>
        <Card className='mx-auto max-w-3xl p-8 md:p-10 flex flex-col items-center gap-y-6'>
          <CardHeader className='w-full flex flex-col items-center gap-y-4'>
            <div className='size-10 md:size-12 flex items-center justify-center bg-blue-100 rounded-lg'>
              <Sparkles className='size-4 md:size-6 text-blue-500' />
            </div>

            <div className='flex flex-col items-center gap-y-2 text-center'>
              <h2 className='text-2xl md:text-3xl font-bold tracking-tight'>
                Ready to start your JavaScript journey?
              </h2>

              <p className='max-w-2xl text-xs md:text-sm text-muted-foreground'>
                Explore the concepts, read the first material, and practice with
                test cases directly in your browser.
              </p>
            </div>
          </CardHeader>

          <CardContent className='w-full flex flex-col items-center gap-y-4'>
            <div className='flex flex-wrap justify-center gap-2'>
              {ctaHighlights.map((highlight) => (
                <Badge
                  key={highlight}
                  variant={'outline'}
                >
                  {highlight}
                </Badge>
              ))}
            </div>

            <Button
              variant={'tertiary'}
              nativeButton={false}
              render={<Link href={'/modules'} />}
            >
              Explore Curriculum
              <ArrowRight className='size-4' />
            </Button>
          </CardContent>
        </Card>
      </section>
    </>
  );
}
