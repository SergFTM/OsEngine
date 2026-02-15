import { FastifyInstance } from "fastify";
import { PrismaClient } from "@prisma/client";
import { serverManagement, grpcUnary } from "../grpc/client.js";
import { authenticate } from "../middleware/auth.js";

const prisma = new PrismaClient();

// Supported exchange types with display names
const EXCHANGE_TYPES = [
  { type: "Binance", name: "Binance Spot", category: "Crypto" },
  { type: "BinanceFutures", name: "Binance Futures", category: "Crypto" },
  { type: "Bybit", name: "Bybit", category: "Crypto" },
  { type: "OKX", name: "OKX", category: "Crypto" },
  { type: "Bitget", name: "Bitget", category: "Crypto" },
  { type: "GateIo", name: "Gate.io", category: "Crypto" },
  { type: "Kraken", name: "Kraken", category: "Crypto" },
  { type: "KuCoin", name: "KuCoin", category: "Crypto" },
  { type: "HTX", name: "HTX (Huobi)", category: "Crypto" },
  { type: "MEXC", name: "MEXC", category: "Crypto" },
  { type: "Deribit", name: "Deribit", category: "Crypto" },
  { type: "BitMEX", name: "BitMEX", category: "Crypto" },
  { type: "Bitfinex", name: "Bitfinex", category: "Crypto" },
  { type: "CoinBase", name: "Coinbase", category: "Crypto" },
  { type: "InteractiveBrokers", name: "Interactive Brokers", category: "Stock" },
  { type: "Tinkoff", name: "Tinkoff Invest", category: "Stock" },
  { type: "Finam", name: "Finam", category: "Stock" },
  { type: "Alor", name: "Alor", category: "Stock" },
  { type: "Transaq", name: "Transaq (MOEX)", category: "Stock" },
  { type: "QuikLua", name: "QUIK (Lua)", category: "Stock" },
  { type: "MoexFixFastSpot", name: "MOEX FAST Spot", category: "Stock" },
  { type: "MoexFixFastCurrency", name: "MOEX FAST Currency", category: "Stock" },
  { type: "Optimizer", name: "Optimizer (Backtest)", category: "Simulation" },
  { type: "Tester", name: "Tester (Backtest)", category: "Simulation" },
];

// Parse numeric serverId from UUID param; UUID strings fallback to 1 for demo data
function parseServerId(id: string): number {
  const n = Number(id);
  if (Number.isInteger(n) && n > 0) return n;
  return 1; // Demo fallback
}

export async function serverRoutes(app: FastifyInstance) {
  app.addHook("preHandler", authenticate);

  // List exchange types (local + gRPC fallback)
  app.get("/servers/types", async () => {
    try {
      const result = await grpcUnary(serverManagement, "getAvailableServerTypes", {});
      return result;
    } catch {
      return { types: EXCHANGE_TYPES };
    }
  });

  // List created servers (from DB)
  app.get("/servers", async () => {
    const servers = await prisma.serverInstance.findMany({
      orderBy: { createdAt: "desc" },
    });
    return { servers };
  });

  // Create server
  app.post("/servers", async (request) => {
    const { serverType } = request.body as { serverType: string };
    const info = EXCHANGE_TYPES.find(e => e.type === serverType);
    const server = await prisma.serverInstance.create({
      data: {
        serverType,
        displayName: info?.name || serverType,
        state: "Disconnect",
      },
    });

    // Also try gRPC
    try {
      await grpcUnary(serverManagement, "createServer", { serverType, uniqueNum: 0 });
    } catch {}

    return server;
  });

  // Get server details
  app.get("/servers/:id", async (request) => {
    const { id } = request.params as { id: string };
    const server = await prisma.serverInstance.findUnique({ where: { id } });
    if (!server) return { error: "Server not found" };
    return server;
  });

  // Update server parameters (API key, secret key, etc.)
  app.put("/servers/:id", async (request) => {
    const { id } = request.params as { id: string };
    const { apiKey, secretKey, extraParams } = request.body as {
      apiKey?: string;
      secretKey?: string;
      extraParams?: Record<string, string>;
    };
    const data: any = {};
    if (apiKey !== undefined) data.apiKey = apiKey;
    if (secretKey !== undefined) data.secretKey = secretKey;
    if (extraParams !== undefined) data.extraParams = extraParams;

    const server = await prisma.serverInstance.update({
      where: { id },
      data,
    });
    return server;
  });

  // Connect server
  app.post("/servers/:id/connect", async (request) => {
    const { id } = request.params as { id: string };
    const server = await prisma.serverInstance.update({
      where: { id },
      data: { state: "Connect" },
    });

    try {
      await grpcUnary(serverManagement, "connectServer", { serverId: parseServerId(id) });
    } catch {}

    return server;
  });

  // Disconnect server
  app.post("/servers/:id/disconnect", async (request) => {
    const { id } = request.params as { id: string };
    const server = await prisma.serverInstance.update({
      where: { id },
      data: { state: "Disconnect" },
    });

    try {
      await grpcUnary(serverManagement, "disconnectServer", { serverId: parseServerId(id) });
    } catch {}

    return server;
  });

  // Delete server
  app.delete("/servers/:id", async (request) => {
    const { id } = request.params as { id: string };
    await prisma.serverInstance.delete({ where: { id } });
    return { ok: true };
  });

  // Get securities for a server (from DB)
  app.get("/servers/:id/securities", async (request) => {
    const { id } = request.params as { id: string };
    // Try gRPC first, fallback to DB
    try {
      const result = await grpcUnary(serverManagement, "getServerStatus", { serverId: parseServerId(id) });
      return result;
    } catch {}

    const securities = await prisma.securityRecord.findMany({
      where: { serverId: parseServerId(id) || 1 },
    });
    return { securities };
  });

  // Get candle history (from DB)
  app.get("/servers/:id/candles", async (request) => {
    const { id } = request.params as { id: string };
    const query = request.query as { securityName?: string; timeFrame?: string; count?: string };
    const securityName = query.securityName || "";
    const timeFrame = query.timeFrame || "1h";
    const count = parseInt(query.count || "500");

    const candles = await prisma.candleRecord.findMany({
      where: {
        securityName,
        serverId: parseServerId(id) || 1,
        timeFrame,
      },
      orderBy: { timeStart: "asc" },
      take: count,
    });

    return {
      candles: candles.map(c => ({
        time: Math.floor(c.timeStart.getTime() / 1000),
        open: c.open,
        high: c.high,
        low: c.low,
        close: c.close,
        volume: c.volume,
      })),
    };
  });
}
