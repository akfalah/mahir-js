'use client';

import React, { useEffect, useState } from 'react';

import api from '@/lib/api';
import { getApiErrorMessage } from '@/lib/get-api-error-message';

import { toast } from '@/components/ui/toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

type Props = { open: boolean; onOpenChange: (open: boolean) => void };

export function ChangePasswordDialog({ open, onOpenChange }: Props) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;

    const timeout = window.setTimeout(() => {
      setCurrentPassword('');
      setNewPassword('');
      setCurrentPassword('');
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [open]);

  const mismatch = confirmPassword !== '' && newPassword !== confirmPassword;
  const canSave =
    currentPassword !== '' &&
    newPassword !== '' &&
    newPassword === confirmPassword &&
    !saving;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!canSave) return;

    setSaving(true);

    try {
      await api.patch('/api/profile/password', {
        currentPassword,
        newPassword,
      });

      toast.add({ type: 'success', description: 'Password updated' });

      onOpenChange(false);
    } catch (e) {
      toast.add({ type: 'error', description: getApiErrorMessage(e) });
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogContent>
        <form
          onSubmit={handleSubmit}
          className='flex flex-col gap-y-4'
        >
          <DialogHeader>
            <DialogTitle>Change password</DialogTitle>

            <DialogDescription>
              Enter your current password, then choose a new one.
            </DialogDescription>
          </DialogHeader>

          <Input
            type='password'
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder='Current password'
            autoComplete='current-password'
          />

          <Input
            type='password'
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder='New password'
            autoComplete='new-password'
          />

          <div className='flex flex-col gap-y-1'>
            <Input
              type='password'
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder='Confirm new password'
              autoComplete='new-password'
            />

            {mismatch && (
              <p className='text-xs text-destructive'>
                Passwords do not match.
              </p>
            )}
          </div>

          <DialogFooter>
            <Button
              variant={'outline'}
              onClick={() => onOpenChange(false)}
              disabled={saving}
            >
              Cancel
            </Button>

            <Button
              type='submit'
              disabled={!canSave}
            >
              {saving ? 'Saving...' : 'Update Password'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
