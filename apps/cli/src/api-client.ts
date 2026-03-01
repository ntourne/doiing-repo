import { loadConfig } from './config.js';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  useApiKey = false
): Promise<T> {
  const config = loadConfig();
  const url = `${config.apiUrl}${path}`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (config.token) {
    if (useApiKey) {
      headers['x-api-key'] = config.token;
    } else {
      headers['Authorization'] = `Bearer ${config.token}`;
    }
  }

  const res = await fetch(url, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  const data = await res.json() as Record<string, unknown>;

  if (!res.ok) {
    throw new ApiError(res.status, (data.error as string) ?? `HTTP ${res.status}`);
  }

  return data as T;
}

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body),
  delete: <T>(path: string) => request<T>('DELETE', path),
};
