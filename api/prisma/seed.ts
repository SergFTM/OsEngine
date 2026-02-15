import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Demo user
  const password = await bcrypt.hash("demo123", 10);
  await prisma.user.upsert({
    where: { email: "demo@osengine.com" },
    update: {},
    create: { email: "demo@osengine.com", name: "Demo Trader", password, role: "TRADER" },
  });

  // Demo servers
  const servers = [
    { serverType: "Binance", displayName: "Binance Spot", state: "Connect" },
    { serverType: "BinanceFutures", displayName: "Binance Futures", state: "Disconnect" },
    { serverType: "Bybit", displayName: "Bybit", state: "Disconnect" },
  ];
  for (const s of servers) {
    const existing = await prisma.serverInstance.findFirst({ where: { serverType: s.serverType } });
    if (!existing) {
      await prisma.serverInstance.create({ data: s });
    }
  }

  // Demo bot
  await prisma.botInstance.upsert({
    where: { instanceName: "Demo_BTC_Grid" },
    update: {},
    create: {
      strategyName: "GridBot",
      instanceName: "Demo_BTC_Grid",
      isActive: true,
      parameters: { security: "BTCUSDT", gridStep: 100, volume: 0.001 },
    },
  });
  await prisma.botInstance.upsert({
    where: { instanceName: "Demo_ETH_Scalper" },
    update: {},
    create: {
      strategyName: "ScalperBot",
      instanceName: "Demo_ETH_Scalper",
      isActive: false,
      parameters: { security: "ETHUSDT", takeProfit: 0.5, stopLoss: 0.3 },
    },
  });

  // Demo candles (BTCUSDT 1h, last 100 bars)
  const now = Date.now();
  let price = 95000;
  const candles = [];
  for (let i = 100; i > 0; i--) {
    const time = new Date(now - i * 3600000);
    const change = (Math.random() - 0.48) * 800;
    const open = price;
    const close = price + change;
    const high = Math.max(open, close) + Math.random() * 400;
    const low = Math.min(open, close) - Math.random() * 400;
    const volume = 50 + Math.random() * 200;
    price = close;
    candles.push({
      securityName: "BTCUSDT",
      serverId: 1,
      timeFrame: "1h",
      timeStart: time,
      open, high, low, close, volume,
    });
  }
  // Upsert candles
  for (const c of candles) {
    await prisma.candleRecord.upsert({
      where: {
        securityName_serverId_timeFrame_timeStart: {
          securityName: c.securityName,
          serverId: c.serverId,
          timeFrame: c.timeFrame,
          timeStart: c.timeStart,
        },
      },
      update: { open: c.open, high: c.high, low: c.low, close: c.close, volume: c.volume },
      create: c,
    });
  }

  // Demo securities
  const securities = [
    { name: "BTCUSDT", nameFull: "Bitcoin / USDT", nameClass: "Spot", priceStep: 0.01, lot: 0.001, serverId: 1, exchange: "Binance" },
    { name: "ETHUSDT", nameFull: "Ethereum / USDT", nameClass: "Spot", priceStep: 0.01, lot: 0.01, serverId: 1, exchange: "Binance" },
    { name: "SOLUSDT", nameFull: "Solana / USDT", nameClass: "Spot", priceStep: 0.01, lot: 0.1, serverId: 1, exchange: "Binance" },
    { name: "BNBUSDT", nameFull: "BNB / USDT", nameClass: "Spot", priceStep: 0.01, lot: 0.01, serverId: 1, exchange: "Binance" },
    { name: "XRPUSDT", nameFull: "XRP / USDT", nameClass: "Spot", priceStep: 0.0001, lot: 1, serverId: 1, exchange: "Binance" },
  ];
  for (const sec of securities) {
    await prisma.securityRecord.upsert({
      where: { name_serverId: { name: sec.name, serverId: sec.serverId } },
      update: {},
      create: sec,
    });
  }

  // Demo orders
  const orderStates = ["Activ", "Done", "Cancel"];
  for (let i = 0; i < 10; i++) {
    await prisma.orderRecord.create({
      data: {
        numberUser: 1000 + i,
        numberMarket: `MKT-${1000 + i}`,
        securityName: i % 2 === 0 ? "BTCUSDT" : "ETHUSDT",
        portfolioNumber: "Portfolio1",
        side: i % 3 === 0 ? "Sell" : "Buy",
        price: i % 2 === 0 ? 95000 + Math.random() * 1000 : 3200 + Math.random() * 100,
        priceReal: i % 2 === 0 ? 95000 + Math.random() * 1000 : 3200 + Math.random() * 100,
        volume: Math.random() * 2,
        volumeExecute: Math.random() * 1.5,
        state: orderStates[i % 3],
        orderType: i % 4 === 0 ? "Market" : "Limit",
        serverId: 1,
        timeCreate: new Date(now - i * 600000),
        timeDone: i % 3 === 1 ? new Date(now - i * 500000) : null,
      },
    });
  }

  console.log("Seed completed!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
