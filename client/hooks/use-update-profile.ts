import api from '@/lib/api';

import { useAuthStore } from '@/stores/use-auth-store';

import { ApiResponse, User } from '@/types';

import { toast } from '@/components/ui/toast';

type ProfilePayload = { name?: string; email?: string; imageUrl?: string };

export function useUpdateProfile() {
  const setUser = useAuthStore((state) => state.setUser);

  return async (payload: ProfilePayload, successMessage: string) => {
    try {
      const res = await api.patch<ApiResponse<User>>('/auth/profile', payload);

      setUser(res.data.data);
      
      toast.add({ type: 'success', description: successMessage });
    } catch (error) {
      toast.add({
        type: 'error',
        description: error instanceof Error ? error.message : String(error),
        priority: 'high',
      });
    }
  };
}
