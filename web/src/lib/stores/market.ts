import { writable } from 'svelte/store';
import { get } from '$lib/api/client.js';

export interface Security {
  name: string;
  nameFull: string;
  nameClass: string;
  nameId: string;
  priceStep: number;
  lot: number;
}

export interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface Trade {
  id: string;
  price: number;
  volume: number;
  side: string;
  time: string;
}

export interface DepthLevel {
  price: number;
  volume: number;
}

export interface MarketDepth {
  bids: DepthLevel[];
  asks: DepthLevel[];
}

export const securities = writable<Security[]>([]);
export const selectedSecurity = writable<Security | null>(null);
export const candles = writable<Candle[]>([]);
export const trades = writable<Trade[]>([]);
export const depth = writable<MarketDepth>({ bids: [], asks: [] });

export async function loadSecurities(serverId: string | number) {
  try {
    const data = await get<{ securities: Security[] }>(`/servers/${serverId}/securities`);
    securities.set(data.securities || []);
  } catch (e) {
    console.error('Failed to load securities:', e);
  }
}

export async function loadCandles(serverId: string | number, securityName: string, timeFrame: string = '1h', count: number = 500) {
  try {
    const data = await get<{ candles: Candle[] }>(
      `/servers/${serverId}/candles?securityName=${encodeURIComponent(securityName)}&timeFrame=${timeFrame}&count=${count}`
    );
    candles.set(data.candles || []);
  } catch (e) {
    console.error('Failed to load candles:', e);
  }
}
