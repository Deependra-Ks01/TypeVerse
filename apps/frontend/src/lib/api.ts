import { getIdToken } from './firebase';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

interface FetchOptions extends RequestInit {
  auth?: boolean;
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async getHeaders(auth = true): Promise<HeadersInit> {
    const headers: HeadersInit = { 'Content-Type': 'application/json' };
    if (auth) {
      const token = await getIdToken();
      if (token) headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  async fetch<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
    const { auth = true, ...fetchOptions } = options;
    const headers = await this.getHeaders(auth);

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...fetchOptions,
      headers: { ...headers, ...fetchOptions.headers },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || data.message || 'Request failed');
    }

    return data.data ?? data;
  }

  get<T>(endpoint: string, auth = true) {
    return this.fetch<T>(endpoint, { method: 'GET', auth });
  }

  post<T>(endpoint: string, body: unknown, auth = true) {
    return this.fetch<T>(endpoint, { method: 'POST', body: JSON.stringify(body), auth });
  }

  patch<T>(endpoint: string, body: unknown, auth = true) {
    return this.fetch<T>(endpoint, { method: 'PATCH', body: JSON.stringify(body), auth });
  }

  delete<T>(endpoint: string, auth = true) {
    return this.fetch<T>(endpoint, { method: 'DELETE', auth });
  }
}

export const api = new ApiClient(API_URL);
