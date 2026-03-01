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

export class NetworkError extends Error {
  constructor(
    public url: string,
    cause: unknown
  ) {
    const reason = cause instanceof Error ? cause.message : String(cause);
    super(`Cannot reach ${url} — ${reason}`);
    this.name = 'NetworkError';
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

  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch (err) {
    throw new NetworkError(url, err);
  }

  const contentType = res.headers.get('content-type') ?? '';
  let data: Record<string, unknown> = {};
  if (contentType.includes('application/json')) {
    data = await res.json() as Record<string, unknown>;
  }

  if (!res.ok) {
    const message = (data.error as string) ?? `HTTP ${res.status} from ${url}`;
    throw new ApiError(res.status, message);
  }

  return data as T;
}

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body),
  delete: <T>(path: string) => request<T>('DELETE', path),
};
