import axios from 'axios';
import Cookies from 'js-cookie';

const baseURL = process.env.NEXT_PUBLIC_API_BASE_URL;

if (!baseURL) {
  throw new Error('NEXT_PUBLIC_API_BASE_URL is not defined');
}

const SKIP_REDIRECT_PATHS = ['/auth/profile', '/auth/sign-up', '/auth/sign-in'];

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = Cookies.get('token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url: string = error.config?.url ?? '';
    const skipRedirect = SKIP_REDIRECT_PATHS.some((path) => url.includes(path));

    if (
      error.response?.status === 401 &&
      !skipRedirect &&
      typeof window !== 'undefined'
    ) {
      Cookies.remove('token');

      if (window.location.pathname !== '/sign-in') {
        window.location.href = '/sign-in';
      }
    }

    return Promise.reject(error);
  },
);

export default api;
