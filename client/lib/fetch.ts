import api from '@/lib/api';
import { getApiErrorMessage } from '@/lib/get-api-error-message';

import { ApiResponse, FetchParams } from '@/types';

function cleanParams(params?: FetchParams) {
  if (!params) return undefined;

  return Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== null && value !== undefined && value !== '',
    ),
  );
}

export async function fetchData<T>(
  path: string,
  params?: FetchParams,
): Promise<ApiResponse<T>> {
  try {
    const response = await api.get<ApiResponse<T>>(path, {
      params: cleanParams(params),
    });

    return response.data;
  } catch (error) {
    throw new Error(getApiErrorMessage(error));
  }
}
