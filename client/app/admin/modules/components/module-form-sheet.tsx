'use client';

import { useState } from 'react';

import { Module } from '@/types';

import { pickChanged } from '@/lib/helpers/changed-fields';
import { slugify, SLUG_PATTERN } from '@/lib/helpers/slugify';

import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Spinner } from '@/components/ui/spinner';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';

import { PublicFieldError } from '@/components/shared/public-field-error';

export type ModuleFormValues = {
  slug: string;
  title: string;
  description: string;
  order: number;
  isPublished: boolean;
};

function ModuleForm({
  module,
  defaultOrder,
  onSubmit,
  onClose,
}: {
  module: Module | null;
  defaultOrder: number;
  onSubmit: (payload: Partial<ModuleFormValues>) => Promise<void>;
  onClose: () => void;
}) {
  const isEdit = module !== null;

  const [title, setTitle] = useState(module?.title ?? '');
  const [slug, setSlug] = useState(module?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(isEdit); // edit never auto-changes the slug
  const [description, setDescription] = useState(module?.description ?? '');
  const [order, setOrder] = useState(String(module?.order ?? defaultOrder));
  const [isPublished, setIsPublished] = useState(module?.isPublished ?? false);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  const errors = {
    title: title.trim() === '' ? 'Title is required' : null,
    slug: SLUG_PATTERN.test(slug)
      ? null
      : 'Use lowercase letters, numbers and hyphens, e.g. conditional-logic',
    description: description.trim() === '' ? 'Description is required' : null,
    order:
      Number.isInteger(Number(order)) && Number(order) >= 1
        ? null
        : 'Order must be a whole number, 1 or more',
  };

  const hasErrors = Object.values(errors).some(Boolean);

  const handleTitleChange = (value: string) => {
    setTitle(value);

    if (!slugTouched) setSlug(slugify(value));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);

    if (hasErrors) return;

    const values: ModuleFormValues = {
      slug,
      title: title.trim(),
      description: description.trim(),
      order: Number(order),
      isPublished,
    };

    // edit: send only what changed
    const payload = module ? pickChanged(module, values) : values;

    if (module && Object.keys(payload).length === 0) {
      onClose(); // nothing changed
      return;
    }

    setSaving(true);

    try {
      await onSubmit(payload);
      onClose();
    } catch {
      // the hook already showed the error toast: keep the drawer open
    } finally {
      setSaving(false);
    }
  };

  return (
    // min-h-0 + flex-1 lets the middle part scroll while the header and footer stay put
    <form
      onSubmit={handleSubmit}
      className='flex-1 min-h-0 flex flex-col overflow-y-auto'
    >
      <SheetHeader className='border-b pr-12 text-left'>
        <SheetTitle>{isEdit ? 'Edit Module' : 'New Module'}</SheetTitle>

        <SheetDescription>
          {isEdit
            ? 'Change the details of this module.'
            : 'Add a new learning module to the curriculum.'}
        </SheetDescription>
      </SheetHeader>

      <div className='p-4 flex-1 flex flex-col gap-y-5 overflow-y-auto'>
        <Field>
          <FieldLabel htmlFor='module-title'>Title</FieldLabel>

          <Input
            id='module-title'
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            aria-invalid={submitted && !!errors.title}
            autoFocus
          />

          <PublicFieldError message={submitted && errors.title} />
        </Field>

        <Field>
          <FieldLabel htmlFor='module-slug'>Slug</FieldLabel>

          <Input
            id='module-slug'
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value);
            }}
            aria-invalid={submitted && !!errors.slug}
          />

          <PublicFieldError message={submitted && errors.slug} />

          {isEdit && (
            <p className='text-xs text-muted-foreground'>
              Changing the slug changes the module&apos;s URL.
            </p>
          )}
        </Field>

        <Field>
          <FieldLabel htmlFor='module-description'>Description</FieldLabel>

          <Textarea
            id='module-description'
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            aria-invalid={submitted && !!errors.description}
          />

          <PublicFieldError message={submitted && errors.description} />
        </Field>

        <Field>
          <FieldLabel htmlFor='module-order'>Order</FieldLabel>

          <Input
            id='module-order'
            type={'number'}
            min={1}
            value={order}
            onChange={(e) => setOrder(e.target.value)}
            aria-invalid={submitted && !!errors.order}
          />

          <PublicFieldError message={submitted && errors.order} />
        </Field>

        <div className='p-3 flex items-center justify-between gap-x-4 border rounded-lg'>
          <div className='flex flex-col'>
            <label
              htmlFor='module-published'
              className='text-sm font-medium'
            >
              Published
            </label>

            <p className='text-xs text-muted-foreground'>
              Students only see published modules.
            </p>
          </div>

          <Switch
            id='module-published'
            checked={isPublished}
            onCheckedChange={setIsPublished}
          />
        </div>
      </div>

      <SheetFooter className='flex-row justify-end border-t'>
        <Button
          variant={'outline'}
          onClick={onClose}
          disabled={saving}
        >
          Cancel
        </Button>

        <Button
          type={'submit'}
          disabled={saving}
        >
          {saving && <Spinner />}
          {isEdit ? 'Save Changes' : 'Create Module'}
        </Button>
      </SheetFooter>
    </form>
  );
}

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  formKey: number; // changes every time the sheet opens, so the form starts fresh
  module: Module | null; // null = create
  defaultOrder: number;
  onSubmit: (payload: Partial<ModuleFormValues>) => Promise<void>;
};

export function ModuleFormSheet({
  open,
  onOpenChange,
  formKey,
  module,
  defaultOrder,
  onSubmit,
}: Props) {
  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
    >
      <SheetContent
        side={'right'}
        showCloseButton={false}
        className='w-full gap-0 p-0 sm:max-w-md'
      >
        <ModuleForm
          key={formKey}
          module={module}
          defaultOrder={defaultOrder}
          onSubmit={onSubmit}
          onClose={() => onOpenChange(false)}
        />
      </SheetContent>
    </Sheet>
  );
}
