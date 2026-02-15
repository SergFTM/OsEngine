import { PrismaClient } from "@prisma/client";
import { orderExecution, grpcStream } from "../grpc/client.js";

const prisma = new PrismaClient();

// Background data sync: listens to gRPC streams and persists to PostgreSQL
export function startDataSync(serverId: number) {
  console.log(`[DataSync] Starting sync for server ${serverId}`);

  // Sync order updates
  const orderStream = grpcStream(orderExecution, "streamOrderUpdates", { serverId });

  orderStream.on("data", async (update: any) => {
    const order = update.order;
    if (!order) return;

    try {
      await prisma.orderRecord.upsert({
        where: {
          id: `${serverId}-${order.numberUser}`,
        },
        create: {
          id: `${serverId}-${order.numberUser}`,
          numberUser: order.numberUser,
          numberMarket: order.numberMarket || null,
          securityName: order.securityName || "",
          portfolioNumber: order.portfolioNumber || null,
          side: order.side || "",
          price: order.price || 0,
          priceReal: order.priceReal || 0,
          volume: order.volume || 0,
          volumeExecute: order.volumeExecute || 0,
          state: order.state || "",
          orderType: order.orderType || "",
          comment: order.comment || null,
          serverId,
          timeCreate: order.timeCreate ? new Date(order.timeCreate.seconds * 1000) : new Date(),
          timeDone: order.timeDone ? new Date(order.timeDone.seconds * 1000) : null,
        },
        update: {
          state: order.state || "",
          priceReal: order.priceReal || 0,
          volumeExecute: order.volumeExecute || 0,
          timeDone: order.timeDone ? new Date(order.timeDone.seconds * 1000) : null,
        },
      });
    } catch (err) {
      console.error("[DataSync] Order sync error:", err);
    }
  });

  orderStream.on("error", (err: any) => {
    console.error("[DataSync] Order stream error:", err.message);
  });

  // Sync my trades
  const tradeStream = grpcStream(orderExecution, "streamMyTrades", { serverId });

  tradeStream.on("data", async (update: any) => {
    const trade = update.trade;
    if (!trade) return;

    try {
      await prisma.myTradeRecord.create({
        data: {
          numberTrade: trade.numberTrade || "",
          numberOrderParent: trade.numberOrderParent || null,
          securityName: trade.securityName || "",
          side: trade.side || "",
          price: trade.price || 0,
          volume: trade.volume || 0,
          serverId,
          time: trade.time ? new Date(trade.time.seconds * 1000) : new Date(),
        },
      });
    } catch (err) {
      // Ignore duplicate insert errors
      if (!(err as any)?.code?.includes("P2002")) {
        console.error("[DataSync] Trade sync error:", err);
      }
    }
  });

  tradeStream.on("error", (err: any) => {
    console.error("[DataSync] Trade stream error:", err.message);
  });

  console.log("[DataSync] Sync streams started");
}
