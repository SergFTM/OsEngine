import { writable } from 'svelte/store';
import { get } from '$lib/api/client.js';

export interface PortfolioPosition {
  securityName: string;
  valueBegin: number;
  valueCurrent: number;
  valueBlocked: number;
}

export interface Portfolio {
  number: string;
  valueBegin: number;
  valueCurrent: number;
  valueBlocked: number;
  positions: PortfolioPosition[];
}

export const portfolios = writable<Portfolio[]>([]);
export const portfolioLoading = writable(false);

export async function loadPortfolios(serverId: string | number) {
  portfolioLoading.set(true);
  try {
    const data = await get<{ portfolios: Portfolio[] }>(`/portfolio/${serverId}`);
    portfolios.set(data.portfolios || []);
  } catch (e) {
    console.error('Failed to load portfolios:', e);
  } finally {
    portfolioLoading.set(false);
  }
}
