import { writable } from 'svelte/store';
import { post, get } from '$lib/api/client.js';

interface User {
  id: string;
  email: string;
  name: string | null;
  role: string;
}

export const user = writable<User | null>(null);
export const token = writable<string | null>(null);

export function initAuth() {
  if (typeof localStorage === 'undefined') return;
  const stored = localStorage.getItem('token');
  if (stored) {
    token.set(stored);
    loadUser();
  }
}

async function loadUser() {
  try {
    const u = await get<User>('/auth/me');
    user.set(u);
  } catch {
    logout();
  }
}

export async function login(email: string, password: string) {
  const res = await post<{ user: User; token: string }>('/auth/login', { email, password });
  localStorage.setItem('token', res.token);
  token.set(res.token);
  user.set(res.user);
}

export async function register(email: string, password: string, name?: string) {
  const res = await post<{ user: User; token: string }>('/auth/register', { email, password, name });
  localStorage.setItem('token', res.token);
  token.set(res.token);
  user.set(res.user);
}

export function logout() {
  localStorage.removeItem('token');
  token.set(null);
  user.set(null);
}
