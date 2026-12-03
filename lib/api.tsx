import { fetchAuthToken } from './auth-client';
import { clearAuthToken, getAuthToken } from './auth-token';

// In production the browser should call the same-origin `/server-api` proxy so
// Better Auth cookies are not blocked as third-party cookies. An absolute
// NEXT_PUBLIC_API_URL still works for local development or direct API access.
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, '') || '/server-api';

type RequestOptions = RequestInit & {
  params?: Record<string, string | number | boolean | undefined | null>;
};

function buildUrl(endpoint: string, params?: RequestOptions['params']): string {
  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const path = `${API_BASE_URL}${normalizedEndpoint}`;

  const query = new URLSearchParams();
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && String(value).trim() !== '') {
        query.set(key, String(value));
      }
    });
  }

  const queryString = query.toString();

  if (/^https?:\/\//i.test(path)) {
    const url = new URL(path);
    if (queryString) url.search = queryString;
    return url.toString();
  }

  return queryString ? `${path}?${queryString}` : path;
}

async function request<T = unknown>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { params, headers, body, ...rest } = options;
  const url = buildUrl(endpoint, params);

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  const buildHeaders = (token: string | null): HeadersInit => ({
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers,
  });

  const send = (token: string | null) =>
    fetch(url, {
      ...rest,
      body,
      credentials: 'include',
      headers: buildHeaders(token),
    });

  // Prefer a Better Auth JWT so the API can authenticate requests even when
  // the session cookie is not sent (for example when the API is on another
  // domain). Session-cookie auth remains a fallback on the server.
  let token = getAuthToken();
  if (!token) {
    token = await fetchAuthToken();
  }

  let response = await send(token);

  // Access tokens are short-lived. Refresh once and retry after a 401.
  if (response.status === 401 && token) {
    const refreshed = await fetchAuthToken({ force: true });
    if (refreshed && refreshed !== token) {
      response = await send(refreshed);
    } else if (!refreshed) {
      clearAuthToken();
    }
  }

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json().catch(() => null)
    : await response.text().catch(() => null);

  if (!response.ok) {
    const message =
      (typeof data === 'object' &&
        data !== null &&
        'message' in data &&
        typeof (data as { message?: unknown }).message === 'string' &&
        (data as { message: string }).message) ||
      `Request failed with status ${response.status}`;

    throw new Error(message);
  }

  return data as T;
}

export async function uploadImageFile(file: File): Promise<string> {
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!apiKey) {
    throw new Error('NEXT_PUBLIC_IMGBB_API_KEY is not configured');
  }

  const formData = new FormData();
  formData.append('image', file);

  const response = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    body: formData,
  });

  const data = (await response.json().catch(() => null)) as {
    success?: boolean;
    data?: { url?: string; display_url?: string };
    error?: { message?: string };
  } | null;

  const uploadedUrl = data?.data?.url || data?.data?.display_url;
  if (!response.ok || !data?.success || !uploadedUrl) {
    throw new Error(data?.error?.message || 'Failed to upload image to ImgBB');
  }

  return uploadedUrl;
}

export const api = {
  get: <T = unknown>(endpoint: string, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'GET' }),

  post: <T = unknown>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    }),

  patch: <T = unknown>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    request<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    }),

  put: <T = unknown>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    request<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    }),

  delete: <T = unknown>(endpoint: string, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'DELETE' }),
};

export default api;