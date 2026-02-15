import { FastifyInstance } from "fastify";
import { marketData, orderExecution, portfolioService, grpcStream } from "../grpc/client.js";
import type { WebSocket } from "ws";

interface WsMessage {
  action: "subscribe" | "unsubscribe";
  type: string;
  serverId: string | number;
  securityName?: string;
  timeFrame?: string;
}

// --- Demo data generators ---

function randomPrice(base: number, volatility: number): number {
  return +(base + (Math.random() - 0.5) * volatility).toFixed(2);
}

function startDemoCandles(ws: WebSocket, securityName: string, timeFrame: string): NodeJS.Timeout {
  const bases: Record<string, number> = {
    BTCUSDT: 93000, ETHUSDT: 3300, SOLUSDT: 180, BNBUSDT: 620, XRPUSDT: 0.55,
  };
  const base = bases[securityName] || 100;
  const vol = base * 0.005;
  let lastClose = randomPrice(base, vol);

  return setInterval(() => {
    if (ws.readyState !== 1) return;
    const open = lastClose;
    const close = randomPrice(open, vol);
    const high = Math.max(open, close) + Math.random() * vol * 0.5;
    const low = Math.min(open, close) - Math.random() * vol * 0.5;
    const volume = +(Math.random() * 100 + 10).toFixed(2);
    lastClose = close;

    const now = Math.floor(Date.now() / 1000);
    ws.send(JSON.stringify({
      type: "candles",
      data: { candle: { time: now, open, high, low, close, volume } },
    }));
  }, 2000);
}

function startDemoTrades(ws: WebSocket, securityName: string): NodeJS.Timeout {
  const bases: Record<string, number> = {
    BTCUSDT: 93000, ETHUSDT: 3300, SOLUSDT: 180, BNBUSDT: 620, XRPUSDT: 0.55,
  };
  const base = bases[securityName] || 100;

  return setInterval(() => {
    if (ws.readyState !== 1) return;
    const side = Math.random() > 0.5 ? "Buy" : "Sell";
    const price = randomPrice(base, base * 0.002);
    const volume = +(Math.random() * 2 + 0.01).toFixed(4);
    ws.send(JSON.stringify({
      type: "trades",
      data: {
        trade: {
          id: crypto.randomUUID(),
          price,
          volume,
          side,
          time: new Date().toISOString(),
        },
      },
    }));
  }, 800);
}

function startDemoDepth(ws: WebSocket, securityName: string): NodeJS.Timeout {
  const bases: Record<string, number> = {
    BTCUSDT: 93000, ETHUSDT: 3300, SOLUSDT: 180, BNBUSDT: 620, XRPUSDT: 0.55,
  };
  const base = bases[securityName] || 100;
  const step = base * 0.0001;

  return setInterval(() => {
    if (ws.readyState !== 1) return;
    const mid = randomPrice(base, base * 0.001);
    const bids = Array.from({ length: 20 }, (_, i) => ({
      price: +(mid - step * (i + 1)).toFixed(2),
      volume: +(Math.random() * 10 + 0.5).toFixed(4),
    }));
    const asks = Array.from({ length: 20 }, (_, i) => ({
      price: +(mid + step * (i + 1)).toFixed(2),
      volume: +(Math.random() * 10 + 0.5).toFixed(4),
    }));
    ws.send(JSON.stringify({
      type: "depth",
      data: { bids, asks },
    }));
  }, 1000);
}

// --- WebSocket handler ---

export async function wsHandler(app: FastifyInstance) {
  app.get("/ws", { websocket: true }, (socket: WebSocket) => {
    const streams = new Map<string, any>();
    const timers = new Map<string, NodeJS.Timeout>();

    socket.on("message", (raw: Buffer) => {
      let msg: WsMessage;
      try {
        msg = JSON.parse(raw.toString());
      } catch {
        socket.send(JSON.stringify({ error: "Invalid JSON" }));
        return;
      }

      if (msg.action === "subscribe") {
        const key = `${msg.type}:${msg.serverId}:${msg.securityName || ""}:${msg.timeFrame || ""}`;

        if (streams.has(key) || timers.has(key)) {
          socket.send(JSON.stringify({ info: `Already subscribed to ${key}` }));
          return;
        }

        const serverId = typeof msg.serverId === "string" ? parseInt(msg.serverId) || 1 : msg.serverId;

        // Try gRPC first, fall back to demo data
        try {
          let stream: any;

          switch (msg.type) {
            case "candles":
              stream = grpcStream(marketData, "streamCandles", {
                serverId,
                securityName: msg.securityName || "",
                timeFrame: msg.timeFrame || "",
              });
              break;
            case "trades":
              stream = grpcStream(marketData, "streamTrades", {
                serverId,
                securityName: msg.securityName || "",
                timeFrame: "",
              });
              break;
            case "depth":
              stream = grpcStream(marketData, "streamMarketDepth", {
                serverId,
                securityName: msg.securityName || "",
                timeFrame: "",
              });
              break;
            case "orders":
              stream = grpcStream(orderExecution, "streamOrderUpdates", { serverId });
              break;
            case "myTrades":
              stream = grpcStream(orderExecution, "streamMyTrades", { serverId });
              break;
            case "portfolio":
              stream = grpcStream(portfolioService, "streamPortfolioUpdates", { serverId });
              break;
            default:
              socket.send(JSON.stringify({ error: `Unknown type: ${msg.type}` }));
              return;
          }

          stream.on("data", (data: any) => {
            if (socket.readyState === 1) {
              socket.send(JSON.stringify({ type: msg.type, data }));
            }
          });

          stream.on("error", (err: any) => {
            // gRPC failed — start demo fallback
            streams.delete(key);
            startDemoFallback(socket, timers, key, msg);
          });

          stream.on("end", () => {
            streams.delete(key);
          });

          streams.set(key, stream);
        } catch {
          // gRPC not available — use demo immediately
          startDemoFallback(socket, timers, key, msg);
        }

        socket.send(JSON.stringify({ info: `Subscribed to ${msg.type}`, key }));
      }

      if (msg.action === "unsubscribe") {
        const key = `${msg.type}:${msg.serverId}:${msg.securityName || ""}:${msg.timeFrame || ""}`;
        const stream = streams.get(key);
        if (stream) {
          try { stream.cancel(); } catch {}
          streams.delete(key);
        }
        const timer = timers.get(key);
        if (timer) {
          clearInterval(timer);
          timers.delete(key);
        }
        socket.send(JSON.stringify({ info: `Unsubscribed from ${key}` }));
      }
    });

    socket.on("close", () => {
      for (const [, stream] of streams) {
        try { stream.cancel(); } catch {}
      }
      streams.clear();
      for (const [, timer] of timers) {
        clearInterval(timer);
      }
      timers.clear();
    });
  });
}

function startDemoFallback(
  ws: WebSocket,
  timers: Map<string, NodeJS.Timeout>,
  key: string,
  msg: WsMessage
) {
  const sec = msg.securityName || "BTCUSDT";
  let timer: NodeJS.Timeout;

  switch (msg.type) {
    case "candles":
      timer = startDemoCandles(ws, sec, msg.timeFrame || "1h");
      break;
    case "trades":
      timer = startDemoTrades(ws, sec);
      break;
    case "depth":
      timer = startDemoDepth(ws, sec);
      break;
    default:
      return; // No demo for orders/myTrades/portfolio streams
  }

  timers.set(key, timer);
}
