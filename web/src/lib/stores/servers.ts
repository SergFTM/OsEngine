import { writable } from 'svelte/store';
import { get, post, put, del } from '$lib/api/client.js';

export interface ServerType {
  type: string;
  name: string;
  category?: string;
}

export interface ServerInstance {
  id: string;
  serverType: string;
  displayName: string;
  state: string;
  apiKey: string;
  secretKey: string;
  extraParams: Record<string, string>;
}

export const serverTypes = writable<ServerType[]>([]);
export const servers = writable<ServerInstance[]>([]);
export const serversLoading = writable(false);

export async function loadServerTypes() {
  try {
    const data = await get<{ types: ServerType[] }>('/servers/types');
    serverTypes.set(data.types || []);
  } catch (e) {
    console.error('Failed to load server types:', e);
  }
}

export async function loadServers() {
  serversLoading.set(true);
  try {
    const data = await get<{ servers: ServerInstance[] }>('/servers');
    servers.set(data.servers || []);
  } catch (e) {
    console.error('Failed to load servers:', e);
  } finally {
    serversLoading.set(false);
  }
}

export async function createServer(serverType: string) {
  const data = await post<ServerInstance>('/servers', { serverType });
  await loadServers();
  return data;
}

export async function updateServer(id: string, params: { apiKey?: string; secretKey?: string; extraParams?: Record<string, string> }) {
  const data = await put<ServerInstance>(`/servers/${id}`, params);
  await loadServers();
  return data;
}

export async function connectServer(id: string) {
  await post(`/servers/${id}/connect`);
  await loadServers();
}

export async function disconnectServer(id: string) {
  await post(`/servers/${id}/disconnect`);
  await loadServers();
}

export async function deleteServer(id: string) {
  await del(`/servers/${id}`);
  await loadServers();
}
