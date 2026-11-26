import Cookies from 'js-cookie';

import api from '@/lib/api';

import { ApiResponse, User } from '@/types';

type SignInResult = {
  token: string;
  user: Pick<User, 'id' | 'email' | 'name' | 'role'>;
};

export async function signIn(email: string, password: string) {
  const res = await api.post<ApiResponse<SignInResult>>('/auth/sign-in', {
    email,
    password,
  });

  const { token, user } = res.data.data;

  // the axios interceptor reads this cookie; 7 days, same as the JWT
  Cookies.set('token', token, {
    expires: 7,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });

  // the sign-in response has no imageUrl, so load the full profile for the avatar
  try {
    const profile = await api.get<ApiResponse<User>>('/auth/profile');

    return { token, user: profile.data.data };
  } catch {
    return {
      token,
      user: { imageUrl: null, createdAt: '', updatedAt: '', ...user },
    };
  }
}

export async function signUp(payload: {
  name: string;
  email: string;
  password: string;
}) {
  await api.post('/auth/sign-up', payload);
}
