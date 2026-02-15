import { writable } from 'svelte/store';
import { get, post, del } from '$lib/api/client.js';

export interface BotStrategy {
  name: string;
}

export interface BotInstance {
  id: string;
  strategyName: string;
  instanceName: string;
  isActive: boolean;
  parameters: Record<string, any>;
}

export const strategies = writable<BotStrategy[]>([]);
export const bots = writable<BotInstance[]>([]);
export const botsLoading = writable(false);

export async function loadStrategies() {
  try {
    const data = await get<{ strategies: string[] }>('/bots/strategies');
    strategies.set((data.strategies || []).map(name => ({ name })));
  } catch (e) {
    console.error('Failed to load strategies:', e);
  }
}

export async function loadBots() {
  botsLoading.set(true);
  try {
    const data = await get<BotInstance[]>('/bots');
    bots.set(data || []);
  } catch (e) {
    console.error('Failed to load bots:', e);
  } finally {
    botsLoading.set(false);
  }
}

export async function createBot(strategyName: string, instanceName: string) {
  const data = await post<BotInstance>('/bots', { strategyName, instanceName });
  await loadBots();
  return data;
}

export async function startBot(id: string) {
  await post(`/bots/${id}/start`);
  await loadBots();
}

export async function stopBot(id: string) {
  await post(`/bots/${id}/stop`);
  await loadBots();
}

export async function deleteBot(id: string) {
  await del(`/bots/${id}`);
  await loadBots();
}

// Bot Analysis types and store
export interface BotPosition {
  id: number;
  openTime: string;
  closeTime: string;
  openTimeUnix: number;
  closeTimeUnix: number;
  direction: string;
  volume: number;
  entryPrice: number;
  exitPrice: number;
  profit: number;
  profitPercent: number;
}

export interface BotAnalysisSummary {
  netProfit: number;
  netProfitPercent: number;
  sharpe: number;
  profitFactor: number;
  maxDrawdown: number;
  winRate: number;
  totalTrades: number;
  recoveryFactor: number;
}

export interface BotStatRow {
  name: string;
  value: string;
}

export interface EquityPoint {
  time: number;
  value: number;
}

export interface BotAnalysis {
  bot: { instanceName: string; strategyName: string };
  candles: Array<{ time: number; open: number; high: number; low: number; close: number; volume: number }>;
  positions: BotPosition[];
  equityCurve: EquityPoint[];
  statistics: BotStatRow[];
  summary: BotAnalysisSummary;
}

export const botAnalysis = writable<BotAnalysis | null>(null);
export const analysisLoading = writable(false);

export async function loadBotAnalysis(id: string) {
  analysisLoading.set(true);
  try {
    const data = await get<BotAnalysis>(`/bots/${id}/analysis`);
    botAnalysis.set(data);
    return data;
  } catch (e) {
    console.error('Failed to load bot analysis:', e);
    botAnalysis.set(null);
  } finally {
    analysisLoading.set(false);
  }
}
