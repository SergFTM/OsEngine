import { writable } from 'svelte/store';
import type { Node, Edge } from '@xyflow/svelte';

export const strategyNodes = writable<Node[]>([]);
export const strategyEdges = writable<Edge[]>([]);

export interface StrategyTemplate {
  name: string;
  description: string;
  nodes: Node[];
  edges: Edge[];
}

export const STRATEGY_TEMPLATES: StrategyTemplate[] = [
  {
    name: 'SMA Crossover',
    description: 'Buy when fast SMA crosses above slow SMA, sell on reverse',
    nodes: [
      {
        id: 'exchange-1',
        type: 'exchange',
        position: { x: 0, y: 150 },
        data: { exchangeType: 'Binance', securityName: 'BTC/USDT' },
      },
      {
        id: 'indicator-1',
        type: 'indicator',
        position: { x: 280, y: 50 },
        data: { indicatorType: 'SMA', period: 10 },
      },
      {
        id: 'indicator-2',
        type: 'indicator',
        position: { x: 280, y: 250 },
        data: { indicatorType: 'SMA', period: 30 },
      },
      {
        id: 'signal-1',
        type: 'signal',
        position: { x: 560, y: 130 },
        data: { condition: 'crosses_above', threshold: 0 },
      },
      {
        id: 'risk-1',
        type: 'risk',
        position: { x: 840, y: 130 },
        data: { stopLossPercent: 2, takeProfitPercent: 4, maxPositionSize: 10 },
      },
      {
        id: 'order-1',
        type: 'order',
        position: { x: 1120, y: 130 },
        data: { orderType: 'Market' },
      },
    ],
    edges: [
      { id: 'e-ex1-ind1', source: 'exchange-1', target: 'indicator-1', type: 'neon' },
      { id: 'e-ex1-ind2', source: 'exchange-1', target: 'indicator-2', type: 'neon' },
      {
        id: 'e-ind1-sig1',
        source: 'indicator-1',
        target: 'signal-1',
        targetHandle: 'input-a',
        type: 'neon',
      },
      {
        id: 'e-ind2-sig1',
        source: 'indicator-2',
        target: 'signal-1',
        targetHandle: 'input-b',
        type: 'neon',
      },
      { id: 'e-sig1-risk1', source: 'signal-1', target: 'risk-1', type: 'neon' },
      { id: 'e-risk1-ord1', source: 'risk-1', target: 'order-1', type: 'neon' },
    ],
  },
  {
    name: 'RSI Reversal',
    description: 'Buy oversold RSI, sell overbought with Bollinger confirmation',
    nodes: [
      {
        id: 'exchange-1',
        type: 'exchange',
        position: { x: 0, y: 150 },
        data: { exchangeType: 'Binance', securityName: 'ETH/USDT' },
      },
      {
        id: 'indicator-1',
        type: 'indicator',
        position: { x: 280, y: 80 },
        data: { indicatorType: 'RSI', period: 14 },
      },
      {
        id: 'signal-1',
        type: 'signal',
        position: { x: 560, y: 80 },
        data: { condition: 'less_than', threshold: 30 },
      },
      {
        id: 'filter-1',
        type: 'filter',
        position: { x: 560, y: 260 },
        data: { filterType: 'volume_min', value: 1000000 },
      },
      {
        id: 'risk-1',
        type: 'risk',
        position: { x: 840, y: 150 },
        data: { stopLossPercent: 3, takeProfitPercent: 6, maxPositionSize: 5 },
      },
      {
        id: 'order-1',
        type: 'order',
        position: { x: 1120, y: 150 },
        data: { orderType: 'Limit' },
      },
    ],
    edges: [
      { id: 'e-ex1-ind1', source: 'exchange-1', target: 'indicator-1', type: 'neon' },
      { id: 'e-ex1-fil1', source: 'exchange-1', target: 'filter-1', type: 'neon' },
      { id: 'e-ind1-sig1', source: 'indicator-1', target: 'signal-1', type: 'neon' },
      { id: 'e-sig1-risk1', source: 'signal-1', target: 'risk-1', type: 'neon' },
      { id: 'e-fil1-risk1', source: 'filter-1', target: 'risk-1', type: 'neon' },
      { id: 'e-risk1-ord1', source: 'risk-1', target: 'order-1', type: 'neon' },
    ],
  },
  {
    name: 'Bollinger Breakout',
    description: 'Trade breakouts from Bollinger Bands with ATR volatility filter',
    nodes: [
      {
        id: 'exchange-1',
        type: 'exchange',
        position: { x: 0, y: 150 },
        data: { exchangeType: 'Bybit', securityName: 'SOL/USDT' },
      },
      {
        id: 'indicator-1',
        type: 'indicator',
        position: { x: 280, y: 50 },
        data: { indicatorType: 'Bollinger', period: 20, deviation: 2 },
      },
      {
        id: 'indicator-2',
        type: 'indicator',
        position: { x: 280, y: 250 },
        data: { indicatorType: 'ATR', period: 14 },
      },
      {
        id: 'signal-1',
        type: 'signal',
        position: { x: 560, y: 50 },
        data: { condition: 'greater_than', threshold: 0 },
      },
      {
        id: 'filter-1',
        type: 'filter',
        position: { x: 560, y: 250 },
        data: { filterType: 'volatility_min', value: 0.02 },
      },
      {
        id: 'risk-1',
        type: 'risk',
        position: { x: 840, y: 130 },
        data: { stopLossPercent: 1.5, takeProfitPercent: 3, maxPositionSize: 8 },
      },
      {
        id: 'order-1',
        type: 'order',
        position: { x: 1120, y: 130 },
        data: { orderType: 'Market' },
      },
    ],
    edges: [
      { id: 'e-ex1-ind1', source: 'exchange-1', target: 'indicator-1', type: 'neon' },
      { id: 'e-ex1-ind2', source: 'exchange-1', target: 'indicator-2', type: 'neon' },
      { id: 'e-ind1-sig1', source: 'indicator-1', target: 'signal-1', type: 'neon' },
      { id: 'e-ind2-fil1', source: 'indicator-2', target: 'filter-1', type: 'neon' },
      { id: 'e-sig1-risk1', source: 'signal-1', target: 'risk-1', type: 'neon' },
      { id: 'e-fil1-risk1', source: 'filter-1', target: 'risk-1', type: 'neon' },
      { id: 'e-risk1-ord1', source: 'risk-1', target: 'order-1', type: 'neon' },
    ],
  },
];

export function loadTemplate(template: StrategyTemplate): void {
  strategyNodes.set(structuredClone(template.nodes));
  strategyEdges.set(structuredClone(template.edges));
}

export function saveStrategyToLocal(name: string): void {
  const saved = loadSavedStrategies();
  let currentNodes: Node[] = [];
  let currentEdges: Edge[] = [];

  strategyNodes.subscribe((n) => (currentNodes = n))();
  strategyEdges.subscribe((e) => (currentEdges = e))();

  saved[name] = { nodes: currentNodes, edges: currentEdges, savedAt: Date.now() };
  localStorage.setItem('osengine_strategies', JSON.stringify(saved));
}

export function loadSavedStrategies(): Record<
  string,
  { nodes: Node[]; edges: Edge[]; savedAt: number }
> {
  const raw = localStorage.getItem('osengine_strategies');
  if (!raw) return {};

  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}
