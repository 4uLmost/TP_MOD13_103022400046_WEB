export type Priority = 'low' | 'medium' | 'high';

export interface UserProfile {
  id: number;
  name: string;
  email: string;
}

export interface TaskItem {
  id: number;
  userId: number;
  title: string;
  description: string;
  priority: Priority;
  completed: boolean;
  createdAt: string;
}

export interface SuggestedPriority {
  priority: Priority;
  reason: string;
}

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

async function request<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const message = Array.isArray(body.message)
      ? body.message.join(', ')
      : body.message || `Request gagal (${response.status})`;
    throw new Error(message);
  }

  return response.json() as Promise<T>;
}

export function login(email: string, password: string) {
  return request<{ access_token: string; user: UserProfile }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function register(name: string, email: string, password: string) {
  return request<{ access_token: string; user: UserProfile }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
}

export function fetchTasks(token: string) {
  return request<TaskItem[]>('/tasks', {}, token);
}

export function createTask(
  token: string,
  payload: { title: string; description?: string; priority: Priority },
) {
  return request<TaskItem>(
    '/tasks',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token,
  );
}

export function updateTask(
  token: string,
  id: number,
  payload: Partial<Pick<TaskItem, 'title' | 'description' | 'priority' | 'completed'>>,
) {
  return request<TaskItem>(
    `/tasks/${id}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
    token,
  );
}

export function deleteTask(token: string, id: number) {
  return request<{ deleted: boolean }>(`/tasks/${id}`, { method: 'DELETE' }, token);
}

export function suggestPriority(
  token: string,
  payload: { title: string; description?: string },
) {
  return request<SuggestedPriority>(
    '/ai/suggest-priority',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token,
  );
}
