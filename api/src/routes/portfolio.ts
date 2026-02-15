import { FastifyInstance } from "fastify";
import { portfolioService, grpcUnary } from "../grpc/client.js";
import { authenticate } from "../middleware/auth.js";

export async function portfolioRoutes(app: FastifyInstance) {
  app.addHook("preHandler", authenticate);

  app.get("/portfolio/:serverId", async (request) => {
    const { serverId } = request.params as { serverId: string };
    try {
      const result = await grpcUnary(portfolioService, "getPortfolios", {
        serverId: parseInt(serverId),
      });
      return result;
    } catch {
      // Demo portfolio when C# engine is not running
      return {
        portfolios: [
          {
            number: "DemoPortfolio",
            valueBegin: 100000,
            valueCurrent: 103450.75,
            valueBlocked: 12500,
            positions: [
              { securityName: "BTCUSDT", valueBegin: 0.5, valueCurrent: 0.5, valueBlocked: 0 },
              { securityName: "ETHUSDT", valueBegin: 10, valueCurrent: 10.5, valueBlocked: 2 },
              { securityName: "SOLUSDT", valueBegin: 100, valueCurrent: 95, valueBlocked: 0 },
              { securityName: "USDT", valueBegin: 50000, valueCurrent: 48200, valueBlocked: 12500 },
            ],
          },
        ],
      };
    }
  });
}
