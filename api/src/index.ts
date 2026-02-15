import Fastify from "fastify";
import cors from "@fastify/cors";
import jwt from "@fastify/jwt";
import websocket from "@fastify/websocket";
import { config } from "./config.js";
import { authRoutes } from "./routes/auth.js";
import { serverRoutes } from "./routes/servers.js";
import { marketDataRoutes } from "./routes/market-data.js";
import { orderRoutes } from "./routes/orders.js";
import { portfolioRoutes } from "./routes/portfolio.js";
import { botRoutes } from "./routes/bots.js";
import { aiRoutes } from "./routes/ai.js";
import { wsHandler } from "./ws/handler.js";

const app = Fastify({ logger: true });

// Plugins
await app.register(cors, { origin: true, methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'HEAD'] });
await app.register(jwt, { secret: config.jwtSecret });
await app.register(websocket);

// Extend Fastify types for JWT
declare module "fastify" {
  interface FastifyInstance {
    jwt: {
      sign: (payload: object) => string;
    };
  }
}

declare module "@fastify/jwt" {
  interface FastifyJWT {
    payload: { id: string; email: string; role: string };
    user: { id: string; email: string; role: string };
  }
}

// Health check
app.get("/health", async () => ({
  status: "healthy",
  timestamp: new Date().toISOString(),
  grpcTarget: config.grpcHost,
}));

// Routes
await app.register(authRoutes);
await app.register(serverRoutes);
await app.register(marketDataRoutes);
await app.register(orderRoutes);
await app.register(portfolioRoutes);
await app.register(botRoutes);
await app.register(aiRoutes);
await app.register(wsHandler);

// Start
try {
  await app.listen({ port: config.port, host: "0.0.0.0" });
  console.log(`OsEngine API listening on http://0.0.0.0:${config.port}`);
  console.log(`gRPC target: ${config.grpcHost}`);
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
