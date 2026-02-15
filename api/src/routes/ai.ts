import { FastifyInstance } from "fastify";
import { authenticate } from "../middleware/auth.js";

const AI_URL = process.env.AI_URL || "http://localhost:8000";

export async function aiRoutes(app: FastifyInstance) {
  app.addHook("preHandler", authenticate);

  // Proxy analyze request to Python AI
  app.post("/ai/analyze", async (request, reply) => {
    const body = request.body as any;
    try {
      const resp = await fetch(`${AI_URL}/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await resp.json();
      return data;
    } catch (e: any) {
      reply.status(502);
      return { error: "AI service unavailable", detail: e.message };
    }
  });

  // Proxy chat request to Python AI
  app.post("/ai/chat", async (request, reply) => {
    const body = request.body as any;
    try {
      const resp = await fetch(`${AI_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await resp.json();
      return data;
    } catch (e: any) {
      reply.status(502);
      return { error: "AI service unavailable", detail: e.message };
    }
  });

  // Proxy indicators request
  app.post("/ai/indicators", async (request, reply) => {
    const body = request.body as any;
    try {
      const resp = await fetch(`${AI_URL}/indicators`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await resp.json();
      return data;
    } catch (e: any) {
      reply.status(502);
      return { error: "AI service unavailable", detail: e.message };
    }
  });

  // Proxy patterns request
  app.post("/ai/patterns", async (request, reply) => {
    const body = request.body as any;
    try {
      const resp = await fetch(`${AI_URL}/patterns`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await resp.json();
      return data;
    } catch (e: any) {
      reply.status(502);
      return { error: "AI service unavailable", detail: e.message };
    }
  });

  // AI health check
  app.get("/ai/health", async (_request, reply) => {
    try {
      const resp = await fetch(`${AI_URL}/health`);
      const data = await resp.json();
      return data;
    } catch (e: any) {
      reply.status(502);
      return { error: "AI service unavailable", detail: e.message };
    }
  });
}
