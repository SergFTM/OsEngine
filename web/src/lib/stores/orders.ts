import { writable } from 'svelte/store';
import { post, del } from '$lib/api/client.js';

export interface Order {
  id: string;
  numberUser: number;
  numberMarket: string;
  securityName: string;
  side: string;
  price: number;
  priceReal: number;
  volume: number;
  volumeExecute: number;
  state: string;
  orderType: string;
  timeCreate: string;
}

export interface MyTrade {
  id: string;
  numberTrade: string;
  securityName: string;
  side: string;
  price: number;
  volume: number;
  time: string;
}

export const orders = writable<Order[]>([]);
export const myTrades = writable<MyTrade[]>([]);

export async function placeOrder(params: {
  serverId: number;
  securityName: string;
  portfolioNumber: string;
  side: string;
  price: number;
  volume: number;
  orderType: string;
}) {
  return post('/orders', params);
}

export async function cancelOrder(serverId: number, orderNumber: number) {
  return del(`/orders/${serverId}/${orderNumber}`);
}

export async function cancelAllOrders(serverId: number) {
  return del(`/orders?serverId=${serverId}`);
}
