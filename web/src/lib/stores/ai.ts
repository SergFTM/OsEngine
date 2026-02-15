import { writable } from 'svelte/store';
import { post } from '$lib/api/client.js';

export interface AiSignal {
  type: string;
  confidence: number;
  reasons: string[];
}

export interface AiAnalysis {
  security: string;
  timeFrame: string;
  signal: AiSignal;
  indicators: Record<string, number | null>;
  patterns: Array<{ name: string; direction: string; strength: number; candleIndex: number }>;
  lastPrice: number;
  candleCount: number;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export const analysis = writable<AiAnalysis | null>(null);
export const chatMessages = writable<ChatMessage[]>([]);
export const analyzing = writable(false);
export const chatLoading = writable(false);

export async function analyzeMarket(serverId: string, securityName: string, timeFrame: string = '1h') {
  analyzing.set(true);
  try {
    const data = await post<AiAnalysis>('/ai/analyze', {
      server_id: serverId,
      security_name: securityName,
      time_frame: timeFrame,
    });
    analysis.set(data);
    return data;
  } catch (e) {
    console.error('Analysis failed:', e);
    return null;
  } finally {
    analyzing.set(false);
  }
}

export async function sendChatMessage(message: string, serverId: string | null = null) {
  chatMessages.update(msgs => [...msgs, { role: 'user', content: message }]);
  chatLoading.set(true);
  try {
    const allMsgs: ChatMessage[] = [];
    chatMessages.subscribe(m => { allMsgs.push(...m); })();

    const data = await post<{ reply: string }>('/ai/chat', {
      messages: allMsgs,
      server_id: serverId,
    });
    chatMessages.update(msgs => [...msgs, { role: 'assistant', content: data.reply }]);
    return data.reply;
  } catch (e) {
    const errMsg = 'Sorry, AI service is unavailable. Please check that the Python AI server is running on port 8000.';
    chatMessages.update(msgs => [...msgs, { role: 'assistant', content: errMsg }]);
    return errMsg;
  } finally {
    chatLoading.set(false);
  }
}

export function clearChat() {
  chatMessages.set([]);
}
