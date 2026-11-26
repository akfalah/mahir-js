'use client';

import { useState } from 'react';

import { Role, User } from '@/types';

import { pickChanged } from '@/lib/helpers/changed-fields';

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

import { PublicFieldError } from '@/components/shared/public-field-error';
import {
  PublicFilterSelect,
  Item,
} from '@/components/shared/public-filter-select';

import { Eye, EyeOff, RefreshCw } from 'lucide-react';

export type UserFormValues = {
  name: string;
  email: string;
  role: Role;
  password: string;
};

const MIN_PASSWORD = 8; // keep this equal to the sign-up rule in the backend
const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';

const roleItems: Item[] = [
  { label: 'Student', value: 'STUDENT' },
  { label: 'Admin', value: 'ADMIN' },
];

// no look-alike characters (0/O, 1/l/I), so it can be read out loud
function generatePassword(length = 12) {
  const bytes = crypto.getRandomValues(new Uint32Array(length));

  return Array.from(bytes, (n) => ALPHABET[n % ALPHABET.length]).join('');
}

function UserForm({
  user,
  onSubmit,
  onClose,
}: {
  user: User | null;
  onSubmit: (payload: Partial<UserFormValues>) => Promise<void>;
  onClose: () => void;
}) {
  const isEdit = user !== null;

  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [role, setRole] = useState<string | null>(user?.role ?? 'STUDENT');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  const errors = {
    name: name.trim() === '' ? 'Name is required' : null,
    email: EMAIL_PATTERN.test(email.trim()) ? null : 'Enter a valid email',
    password:
      isEdit && password === ''
        ? null // edit: empty means "keep the current password"
        : password.length >= MIN_PASSWORD
          ? null
          : `At least ${MIN_PASSWORD} characters`,
  };

  const hasErrors = Object.values(errors).some(Boolean);

  const handleGenerate = () => {
    setPassword(generatePassword());
    setShowPassword(true); // so the admin can read and copy it
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);

    if (hasErrors) return;

    const values = {
      name: name.trim(),
      email: email.trim(),
      role: role as Role,
    };

    // edit: only what changed, and the password only when one was typed
    const payload: Partial<UserFormValues> = user
      ? {
          ...pickChanged(user, values),
          ...(password !== '' && { password }),
        }
      : { ...values, password };

    if (user && Object.keys(payload).length === 0) {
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
        <SheetTitle>{isEdit ? 'Edit User' : 'New User'}</SheetTitle>

        <SheetDescription>
          {isEdit
            ? 'Change this account. Leave the password empty to keep it.'
            : 'Create an account. The user can sign in with these details.'}
        </SheetDescription>
      </SheetHeader>

      <div className='p-4 flex-1 flex flex-col gap-y-5 overflow-y-auto'>
        <Field>
          <FieldLabel htmlFor='user-name'>Full name</FieldLabel>

          <Input
            id='user-name'
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={submitted && !!errors.name}
            autoFocus
          />

          <PublicFieldError message={submitted && errors.name} />
        </Field>

        <Field>
          <FieldLabel htmlFor='user-email'>Email</FieldLabel>

          <Input
            id='user-email'
            type={'email'}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={submitted && !!errors.email}
          />

          <PublicFieldError message={submitted && errors.email} />
        </Field>

        <Field>
          <FieldLabel>Role</FieldLabel>

          <PublicFilterSelect
            title='Role'
            items={roleItems}
            value={role}
            onChange={setRole}
          />
        </Field>

        <Field>
          <FieldLabel htmlFor='user-password'>
            {isEdit ? 'New password (optional)' : 'Password'}
          </FieldLabel>

          <div className='flex gap-x-2'>
            <Input
              id='user-password'
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete='new-password'
              className='font-mono'
              aria-invalid={submitted && !!errors.password}
            />

            <Button
              variant={'outline'}
              size='icon'
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword((value) => !value)}
            >
              {showPassword ? <EyeOff /> : <Eye />}
            </Button>

            <Button
              variant={'outline'}
              onClick={handleGenerate}
            >
              <RefreshCw />
              Generate
            </Button>
          </div>

          <PublicFieldError message={submitted && errors.password} />

          <p className='text-xs text-muted-foreground'>
            {isEdit
              ? 'Filling this in resets their password. Tell them the new one: it is not shown again. Their current session stays signed in until it expires.'
              : 'Share it with the user in a safe way. It is not shown again.'}
          </p>
        </Field>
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
          {isEdit ? 'Save Changes' : 'Create User'}
        </Button>
      </SheetFooter>
    </form>
  );
}

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  formKey: number;
  user: User | null; // null = create
  onSubmit: (payload: Partial<UserFormValues>) => Promise<void>;
};

export function UserFormSheet({
  open,
  onOpenChange,
  formKey,
  user,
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
        <UserForm
          key={formKey}
          user={user}
          onSubmit={onSubmit}
          onClose={() => onOpenChange(false)}
        />
      </SheetContent>
    </Sheet>
  );
}
