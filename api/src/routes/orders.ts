import { FastifyInstance } from "fastify";
import { orderExecution, grpcUnary } from "../grpc/client.js";
import { authenticate } from "../middleware/auth.js";

export async function orderRoutes(app: FastifyInstance) {
  app.addHook("preHandler", authenticate);

  app.post("/orders", async (request) => {
    const body = request.body as {
      serverId: number;
      securityName: string;
      portfolioNumber: string;
      side: string;
      price: number;
      volume: number;
      orderType: string;
      comment?: string;
    };

    const result = await grpcUnary(orderExecution, "placeOrder", {
      serverId: body.serverId,
      securityName: body.securityName,
      portfolioNumber: body.portfolioNumber,
      side: body.side,
      price: body.price,
      volume: body.volume,
      orderType: body.orderType,
      comment: body.comment || "",
    });
    return result;
  });

  app.delete("/orders/:orderNumberUser", async (request) => {
    const { orderNumberUser } = request.params as { orderNumberUser: string };
    const { serverId } = request.query as { serverId: string };

    const result = await grpcUnary(orderExecution, "cancelOrder", {
      serverId: parseInt(serverId),
      orderNumberUser: parseInt(orderNumberUser),
    });
    return result;
  });

  app.delete("/orders", async (request) => {
    const { serverId } = request.query as { serverId: string };
    const result = await grpcUnary(orderExecution, "cancelAllOrders", {
      serverId: parseInt(serverId),
    });
    return result;
  });

  app.get("/orders/active", async (request) => {
    const { serverId } = request.query as { serverId: string };
    const result = await grpcUnary(orderExecution, "getActiveOrders", {
      serverId: parseInt(serverId),
    });
    return result;
  });
}
