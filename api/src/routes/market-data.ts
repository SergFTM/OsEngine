import { FastifyInstance } from "fastify";
import { PrismaClient } from "@prisma/client";
import { marketData, grpcUnary } from "../grpc/client.js";
import { authenticate } from "../middleware/auth.js";

const prisma = new PrismaClient();

export async function marketDataRoutes(app: FastifyInstance) {
  app.addHook("preHandler", authenticate);

  app.get("/securities/:serverId", async (request) => {
    const { serverId } = request.params as { serverId: string };
    try {
      const result = await grpcUnary(marketData, "getSecurities", {
        serverId: parseInt(serverId),
      });
      return result;
    } catch {
      // Fallback to DB
      const securities = await prisma.securityRecord.findMany({
        where: { serverId: parseInt(serverId) || 1 },
      });
      return { securities };
    }
  });

  app.get("/candles/:serverId", async (request) => {
    const { serverId } = request.params as { serverId: string };
    const query = request.query as {
      securityName?: string;
      timeFrame?: string;
      count?: string;
    };
    const securityName = query.securityName || "BTCUSDT";
    const timeFrame = query.timeFrame || "1h";
    const count = parseInt(query.count || "500");

    // Try gRPC
    try {
      const result = await grpcUnary(marketData, "getCandleHistory", {
        serverId: parseInt(serverId),
        securityName,
        timeFrame,
        candleCount: count,
      });
      return result;
    } catch {}

    // Fallback to DB
    const candles = await prisma.candleRecord.findMany({
      where: { securityName, serverId: parseInt(serverId) || 1, timeFrame },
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

  // Note: /servers/:id/securities and /servers/:id/candles are defined in servers.ts
}
