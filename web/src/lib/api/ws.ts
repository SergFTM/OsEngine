type WsCallback = (data: any) => void;

class WsClient {
  private ws: WebSocket | null = null;
  private listeners = new Map<string, Set<WsCallback>>();
  private subscriptions = new Map<string, { type: string; serverId: string; securityName: string; timeFrame: string }>();
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private url = 'ws://localhost:3000/ws';

  connect() {
    if (this.ws?.readyState === WebSocket.OPEN) return;

    this.ws = new WebSocket(this.url);

    this.ws.onopen = () => {
      console.log('[WS] Connected');
      // Resubscribe all active subscriptions
      for (const [, sub] of this.subscriptions) {
        this.sendSubscribe(sub.type, sub.serverId, sub.securityName, sub.timeFrame);
      }
    };

    this.ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type && msg.data) {
          // Fan-out to all listeners of this type
          const typeListeners = this.listeners.get(msg.type);
          if (typeListeners) {
            for (const cb of typeListeners) cb(msg.data);
          }
        }
      } catch {}
    };

    this.ws.onclose = () => {
      console.log('[WS] Disconnected, reconnecting in 3s...');
      this.reconnectTimer = setTimeout(() => this.connect(), 3000);
    };

    this.ws.onerror = () => {};
  }

  disconnect() {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.ws?.close();
    this.ws = null;
  }

  subscribe(
    type: string,
    serverId: string | number,
    securityName = '',
    timeFrame = '',
    callback: WsCallback
  ): () => void {
    const subKey = `${type}:${serverId}:${securityName}:${timeFrame}`;

    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type)!.add(callback);

    // Track subscription for reconnect
    this.subscriptions.set(subKey, {
      type,
      serverId: String(serverId),
      securityName,
      timeFrame,
    });

    if (this.ws?.readyState === WebSocket.OPEN) {
      this.sendSubscribe(type, String(serverId), securityName, timeFrame);
    }

    return () => {
      this.listeners.get(type)?.delete(callback);
      this.subscriptions.delete(subKey);
      // Send unsubscribe
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({
          action: 'unsubscribe',
          type,
          serverId: String(serverId),
          securityName,
          timeFrame,
        }));
      }
    };
  }

  private sendSubscribe(type: string, serverId: string, securityName: string, timeFrame: string) {
    this.ws?.send(JSON.stringify({
      action: 'subscribe',
      type,
      serverId,
      securityName,
      timeFrame,
    }));
  }
}

export const wsClient = new WsClient();
