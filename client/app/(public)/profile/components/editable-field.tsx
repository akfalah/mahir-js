'use client';

import { useState } from 'react';
import { cn } from 'cn';

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';

import { Check, LucideIcon, PenLine, X } from 'lucide-react';

type Props = {
  icon: LucideIcon;
  iconClassName: string;
  label: string;
  value: string;
  type?: 'text' | 'email';
  onSave: (value: string) => Promise<void>;
};

export function EditableField({
  icon: Icon,
  iconClassName,
  label,
  value,
  type = 'text',
  onSave,
}: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const trimmed = draft.trim();
  const changed = trimmed !== '' && trimmed !== value;

  const startEditing = () => {
    setDraft(value);
    setEditing(true);
  };

  const cancel = () => {
    setEditing(false);
    setDraft(value);
  };

  const confirm = async () => {
    setSaving(true);

    try {
      await onSave(trimmed);

      setEditing(false);
    } catch {
    } finally {
      setSaving(false);
      setConfirmOpen(false);
    }
  };

  return (
    <>
      <div className='w-full grid grid-cols-[auto_1fr] gap-y-1 gap-x-3'>
        <div
          className={cn(
            'size-11 lg:size-12 row-span-2 flex items-center justify-center rounded-md',
            iconClassName,
          )}
        >
          <Icon className='size-5 lg:size-6' />
        </div>

        <p className='text-xs lg:text-sm text-muted-foreground'>{label}</p>

        {editing ? (
          <div className='flex items-center gap-x-2'>
            <Input
              type={type}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && changed) setConfirmOpen(true);
                if (e.key === 'Escape') cancel();
              }}
              className='h-8 text-sm lg:text-base'
              autoFocus
            />

            <Button
              variant={'ghost'}
              size={'icon-xs'}
              onClick={cancel}
              aria-label='Cancel'
            >
              <X />
            </Button>

            <Button
              variant={'ghost'}
              size={'icon-xs'}
              onClick={() => setConfirmOpen(true)}
              disabled={!changed}
              aria-label='Save'
            >
              <Check />
            </Button>
          </div>
        ) : (
          <div className='h-8 flex items-center justify-between'>
            <p className='text-sm lg:text-base'>{value}</p>

            <Button
              variant={'link'}
              size={'icon-xs'}
              onClick={startEditing}
              aria-label={`Edit ${label}`}
            >
              <PenLine className='text-foreground' />
            </Button>
          </div>
        )}
      </div>

      <AlertDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Change your {label.toLowerCase()}?
            </AlertDialogTitle>

            <AlertDialogDescription>
              It will change from <strong>{value}</strong> to{' '}
              <strong>{trimmed}</strong>.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <Button
              variant={'outline'}
              onClick={() => setConfirmOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>

            <Button
              onClick={confirm}
              disabled={saving}
            >
              {saving && <Spinner />}
              {saving ? 'Saving' : 'Confirm'}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
