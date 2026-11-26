'use client';

import { useState } from 'react';

import { Material, Module } from '@/types';

import { useFetch } from '@/hooks/use-fetch';

import { pickChanged } from '@/lib/helpers/changed-fields';
import { SLUG_PATTERN, slugify } from '@/lib/helpers/slugify';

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
import {
  PublicFilterSelect,
  Item,
} from '@/components/shared/public-filter-select';
import { PublicMaterialContent } from '@/components/shared/public-material-content';

export type MaterialFormValues = {
  moduleId: number;
  slug: string;
  title: string;
  description: string;
  content: string;
  order: number;
  isPublished: boolean;
};

function MaterialForm({
  material,
  modules,
  onSubmit,
  onClose,
}: {
  material: Material | null;
  modules: Module[];
  onSubmit: (payload: Partial<MaterialFormValues>) => Promise<void>;
  onClose: () => void;
}) {
  const isEdit = material !== null;

  const [moduleId, setModuleId] = useState<string | null>(
    material ? String(material.moduleId) : null,
  );
  const [title, setTitle] = useState(material?.title ?? '');
  const [slug, setSlug] = useState(material?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(isEdit); // edit never auto-changes the slug
  const [description, setDescription] = useState(material?.description ?? '');
  const [content, setContent] = useState(material?.content ?? '');
  const [tab, setTab] = useState<'write' | 'preview'>('write');
  const [order, setOrder] = useState(material ? String(material.order) : '');
  const [isPublished, setIsPublished] = useState(
    material?.isPublished ?? false,
  );
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  // the next free order in the chosen module (create only)
  const { pagination } = useFetch<Material[]>(
    '/materials',
    { moduleId, limit: 1 },
    { enabled: !isEdit && moduleId !== null },
  );
  const suggestedOrder = (pagination?.total ?? 0) + 1;

  // an empty order field means "use the suggestion"
  const orderNumber = order.trim() === '' ? suggestedOrder : Number(order);

  const errors = {
    moduleId: moduleId === null ? 'Choose a module' : null,
    title: title.trim() === '' ? 'Title is required' : null,
    slug: SLUG_PATTERN.test(slug)
      ? null
      : 'Use lowercase letters, numbers and hyphens, e.g. if-else',
    description: description.trim() === '' ? 'Description is required' : null,
    content: content.trim() === '' ? 'Content is required' : null,
    order:
      Number.isInteger(orderNumber) && orderNumber >= 1
        ? null
        : 'Order must be a whole number, 1 or more',
  };

  const hasErrors = Object.values(errors).some(Boolean);

  const moduleItems: Item[] = [
    { label: 'Select a module', value: null },
    ...modules.map((item) => ({ label: item.title, value: String(item.id) })),
  ];

  const handleTitleChange = (value: string) => {
    setTitle(value);

    if (!slugTouched) setSlug(slugify(value));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);

    if (hasErrors) return;

    const values: MaterialFormValues = {
      moduleId: Number(moduleId),
      slug,
      title: title.trim(),
      description: description.trim(),
      content,
      order: orderNumber,
      isPublished,
    };

    // edit: send only what changed (and never the module)
    const payload = material
      ? pickChanged(material, values, ['moduleId'])
      : values;

    if (material && Object.keys(payload).length === 0) {
      onClose(); // nothing changed
      return;
    }

    setSaving(true);

    try {
      await onSubmit(payload);
      onClose();
    } catch {
      // the hook already showed the error toast: keep the sheet open
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className='flex-1 min-h-0 flex flex-col overflow-y-auto'
    >
      <SheetHeader className='border-b pr-12 text-left'>
        <SheetTitle>{isEdit ? 'Edit Material' : 'New Material'}</SheetTitle>

        <SheetDescription>
          {isEdit
            ? 'Change the details and content of this material.'
            : 'Add a new learning material to a module.'}
        </SheetDescription>
      </SheetHeader>

      <div className='p-4 flex-1 flex flex-col gap-y-5 overflow-y-auto'>
        <Field>
          <FieldLabel>Module</FieldLabel>

          {isEdit ? (
            <>
              <Input
                value={material.module?.title ?? ''}
                disabled
              />

              <p className='text-xs text-muted-foreground'>
                A material can&apos;t be moved to another module.
              </p>
            </>
          ) : (
            <>
              <PublicFilterSelect
                title='Module'
                items={moduleItems}
                value={moduleId}
                onChange={setModuleId}
              />

              <PublicFieldError message={submitted && errors.moduleId} />
            </>
          )}
        </Field>

        <Field>
          <FieldLabel htmlFor='material-title'>Title</FieldLabel>

          <Input
            id='material-title'
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            aria-invalid={submitted && !!errors.title}
          />

          <PublicFieldError message={submitted && errors.title} />
        </Field>

        <Field>
          <FieldLabel htmlFor='material-slug'>Slug</FieldLabel>

          <Input
            id='material-slug'
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value);
            }}
            aria-invalid={submitted && !!errors.slug}
          />

          <PublicFieldError message={submitted && errors.slug} />

          <p className='text-xs text-muted-foreground'>
            Must be unique across all materials
            {isEdit && ', and changing it changes the material’s URL'}.
          </p>
        </Field>

        <Field>
          <FieldLabel htmlFor='material-description'>Description</FieldLabel>

          <Textarea
            id='material-description'
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            aria-invalid={submitted && !!errors.description}
          />

          <PublicFieldError message={submitted && errors.description} />
        </Field>

        <Field>
          <div className='flex items-center justify-between'>
            <FieldLabel htmlFor='material-content'>Content (HTML)</FieldLabel>

            <div className='flex gap-x-1'>
              <Button
                type={'button'}
                size={'xs'}
                variant={tab === 'write' ? 'secondary' : 'ghost'}
                onClick={() => setTab('write')}
              >
                Write
              </Button>

              <Button
                type={'button'}
                size={'xs'}
                variant={tab === 'preview' ? 'secondary' : 'ghost'}
                onClick={() => setTab('preview')}
              >
                Preview
              </Button>
            </div>
          </div>

          {tab === 'write' ? (
            <Textarea
              id='material-content'
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={16}
              spellCheck={false}
              className='font-mono text-xs'
              aria-invalid={submitted && !!errors.content}
            />
          ) : (
            <div className='min-h-60 rounded-md border p-4'>
              {content.trim() === '' ? (
                <p className='text-sm text-muted-foreground'>
                  Nothing to preview yet.
                </p>
              ) : (
                <PublicMaterialContent content={content} />
              )}
            </div>
          )}

          <PublicFieldError message={submitted && errors.content} />

          <p className='text-xs text-muted-foreground'>
            Write code samples as{' '}
            <code>{'<pre><code class="language-js">...</code></pre>'}</code>.
          </p>
        </Field>

        <Field>
          <FieldLabel htmlFor='material-order'>Order</FieldLabel>

          <Input
            id='material-order'
            type={'number'}
            min={1}
            value={order}
            onChange={(e) => setOrder(e.target.value)}
            placeholder={moduleId ? String(suggestedOrder) : undefined}
            aria-invalid={submitted && !!errors.order}
          />

          <PublicFieldError message={submitted && errors.order} />

          {!isEdit && moduleId && (
            <p className='text-xs text-muted-foreground'>
              Leave empty to put it last in this module (order {suggestedOrder}
              ).
            </p>
          )}
        </Field>

        <div className='flex items-center justify-between gap-x-4 rounded-lg border p-3'>
          <div className='flex flex-col'>
            <label
              htmlFor='material-published'
              className='text-sm font-medium'
            >
              Published
            </label>

            <p className='text-xs text-muted-foreground'>
              Students only see published materials.
            </p>
          </div>

          <Switch
            id='material-published'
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
          {isEdit ? 'Save Changes' : 'Create Material'}
        </Button>
      </SheetFooter>
    </form>
  );
}

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  formKey: number; // changes every time the sheet opens, so the form starts fresh
  material: Material | null; // null = create
  modules: Module[];
  onSubmit: (payload: Partial<MaterialFormValues>) => Promise<void>;
};

export function MaterialFormSheet({
  open,
  onOpenChange,
  formKey,
  material,
  modules,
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
        <MaterialForm
          key={formKey}
          material={material}
          modules={modules}
          onSubmit={onSubmit}
          onClose={() => onOpenChange(false)}
        />
      </SheetContent>
    </Sheet>
  );
}
