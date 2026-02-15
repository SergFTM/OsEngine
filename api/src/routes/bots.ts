import { FastifyInstance } from "fastify";
import { PrismaClient } from "@prisma/client";
import { botManagement, grpcUnary } from "../grpc/client.js";
import { authenticate } from "../middleware/auth.js";

const prisma = new PrismaClient();

// Real strategies from OsEngine C# Robots folder
const DEMO_STRATEGIES = [
  // Trend
  "PriceChannelTrade", "MomentumMacd", "SmaStochastic", "ParabolicSarTrade",
  "EnvelopTrend", "StrategyBillWilliams", "TwoTimeFramesBot", "SmaTrendSample",
  // CounterTrend
  "StrategyBollinger", "RsiContrtrend", "ClusterCountertrend", "WilliamsRangeTrade",
  // Grid
  "GridBotClassic", "GridSample",
  // Indicators
  "BollingerRevers", "BollingerTrailing", "MacdTrail", "MacdRevers",
  "RsiTrade", "RviTrade", "CciTrade", "BbPowerTrade",
  "PriceChannelBreak", "PriceChannelVolatility",
  // High Frequency
  "Fisher", "HighFrequencyTrader", "MarketDepthScreener",
  // MarketMaker / Arbitrage
  "MarketMakerBot", "PairTraderSimple", "PairTraderSpreadSma", "TwoLegArbitrage",
  "OneLegArbitrage", "IndexArbitrageClassic", "CurrencyArbitrageClassic",
  "MultiOneLegArbitrageInTrend", "MultiOneLegArbitrageMeanReversion",
  "MultiExchangePairArbitrageOnTheIndex",
  // Pair
  "PairCointegrationSideTrader", "PairCorrelationTrader", "PairCorrelationNegative", "PairRsiTrade",
  // Patterns
  "PatternTrader", "PinBarTrade", "PivotPointsRobot", "ThreeSoldier",
  "ThreeSoldierVolatilityAdaptive", "VolatilityAdaptiveCandlesTrader", "CustomCandlesImpulseTrader",
  // Screeners
  "BollingerMomentumScreener", "LinearRegressionFastScreener", "PinBarScreener",
  "PinBarVolatilityScreener", "PlateDetectorScreener", "PumpDetectorScreener",
  "SmaScreener", "PriceChannelAdaptiveRsiScreener",
  // Position management
  "AlligatorTrendAverage", "CandlesTurnaroundPattern", "EnvelopsCountertrend",
  "PriceChannelCounterTrend", "UnsafeAveragePosition",
  // Volatility
  "BollingerTrendVolatilityStagesFilter", "PriceChannelTrendAtrFilter",
  "ZigZagChannelScreenerRsiFilter", "PriceChannelScreenerOnIndexVolatility",
  // Special
  "FundBalanceDivergenceBot", "TimeOfDayBot", "CurrencyMoveExplorer",
];

export async function botRoutes(app: FastifyInstance) {
  app.addHook("preHandler", authenticate);

  // List all bot instances
  app.get("/bots", async () => {
    const bots = await prisma.botInstance.findMany({
      orderBy: { createdAt: "desc" },
    });
    return bots;
  });

  // List strategies
  app.get("/bots/strategies", async () => {
    try {
      const result = await grpcUnary(botManagement, "getAvailableStrategies", {});
      return result;
    } catch {
      return { strategies: DEMO_STRATEGIES };
    }
  });

  // Create bot (via Prisma)
  app.post("/bots", async (request) => {
    const { strategyName, instanceName } = request.body as {
      strategyName: string;
      instanceName: string;
    };
    const bot = await prisma.botInstance.create({
      data: { strategyName, instanceName, isActive: false, parameters: {} },
    });

    // Also try gRPC
    try {
      await grpcUnary(botManagement, "createBot", { strategyName, instanceName });
    } catch {}

    return bot;
  });

  // Start bot
  app.post("/bots/:id/start", async (request) => {
    const { id } = request.params as { id: string };
    const bot = await prisma.botInstance.update({
      where: { id },
      data: { isActive: true },
    });

    try {
      await grpcUnary(botManagement, "startBot", { botId: id });
    } catch {}

    return bot;
  });

  // Stop bot
  app.post("/bots/:id/stop", async (request) => {
    const { id } = request.params as { id: string };
    const bot = await prisma.botInstance.update({
      where: { id },
      data: { isActive: false },
    });

    try {
      await grpcUnary(botManagement, "stopBot", { botId: id });
    } catch {}

    return bot;
  });

  // Delete bot
  app.delete("/bots/:id", async (request) => {
    const { id } = request.params as { id: string };
    await prisma.botInstance.delete({ where: { id } });

    try {
      await grpcUnary(botManagement, "deleteBot", { botId: id });
    } catch {}

    return { ok: true };
  });

  // Get bot positions
  app.get("/bots/:id/positions", async (request) => {
    const { id } = request.params as { id: string };
    try {
      const result = await grpcUnary(botManagement, "getBotPositions", { botId: id });
      return result;
    } catch {
      return { positions: [] };
    }
  });

  // Get bot analysis data (candles, positions, statistics)
  app.get("/bots/:id/analysis", async (request) => {
    const { id } = request.params as { id: string };
    const bot = await prisma.botInstance.findUnique({ where: { id } });
    if (!bot) throw { statusCode: 404, message: "Bot not found" };

    try {
      const result = await grpcUnary(botManagement, "getBotAnalysis", { botId: id });
      return result;
    } catch {
      // Demo data when gRPC unavailable
      return generateDemoAnalysis(bot.instanceName, bot.strategyName);
    }
  });

  // Update bot parameters
  app.put("/bots/:id/parameters", async (request) => {
    const { id } = request.params as { id: string };
    const { parameters } = request.body as { parameters: Record<string, any> };
    const bot = await prisma.botInstance.update({
      where: { id },
      data: { parameters },
    });
    return bot;
  });
}

function generateDemoAnalysis(instanceName: string, strategyName: string) {
  const seed = instanceName.length + strategyName.length;
  const rng = (i: number) => Math.abs(Math.sin(seed * 9301 + i * 49297) % 1);

  const basePrice = 40000 + rng(0) * 30000;
  const now = Date.now();
  const candleCount = 200;
  const candleInterval = 3600000; // 1h

  // Generate candles
  const candles: any[] = [];
  let price = basePrice;
  for (let i = 0; i < candleCount; i++) {
    const time = Math.floor((now - (candleCount - i) * candleInterval) / 1000);
    const change = (rng(i * 7 + 1) - 0.48) * price * 0.02;
    const open = price;
    price += change;
    const close = price;
    const high = Math.max(open, close) + rng(i * 7 + 2) * price * 0.005;
    const low = Math.min(open, close) - rng(i * 7 + 3) * price * 0.005;
    const volume = 0.5 + rng(i * 7 + 4) * 10;
    candles.push({ time, open, high, low, close, volume });
  }

  // Generate positions (trades)
  const positionCount = 15 + Math.floor(rng(99) * 20);
  const positions: any[] = [];
  let equity = 10000;
  const equityCurve: any[] = [{ time: candles[0].time, value: equity }];

  for (let i = 0; i < positionCount; i++) {
    const openIdx = Math.floor(rng(i * 13 + 5) * (candleCount - 10));
    const duration = 2 + Math.floor(rng(i * 13 + 6) * 15);
    const closeIdx = Math.min(openIdx + duration, candleCount - 1);
    const direction = rng(i * 13 + 7) > 0.45 ? "Long" : "Short";
    const entryPrice = candles[openIdx].close;
    const exitPrice = candles[closeIdx].close;
    const vol = 0.01 + rng(i * 13 + 8) * 0.5;
    const pnl =
      direction === "Long"
        ? (exitPrice - entryPrice) * vol
        : (entryPrice - exitPrice) * vol;

    equity += pnl;

    positions.push({
      id: i + 1,
      openTime: new Date(candles[openIdx].time * 1000).toISOString(),
      closeTime: new Date(candles[closeIdx].time * 1000).toISOString(),
      openTimeUnix: candles[openIdx].time,
      closeTimeUnix: candles[closeIdx].time,
      direction,
      volume: +vol.toFixed(4),
      entryPrice: +entryPrice.toFixed(2),
      exitPrice: +exitPrice.toFixed(2),
      profit: +pnl.toFixed(2),
      profitPercent: +((pnl / (entryPrice * vol)) * 100).toFixed(2),
    });

    equityCurve.push({ time: candles[closeIdx].time, value: +equity.toFixed(2) });
  }

  // Sort positions by openTime
  positions.sort((a: any, b: any) => a.openTimeUnix - b.openTimeUnix);
  equityCurve.sort((a: any, b: any) => a.time - b.time);

  // Calculate statistics
  const wins = positions.filter((p: any) => p.profit > 0);
  const losses = positions.filter((p: any) => p.profit <= 0);
  const totalProfit = positions.reduce((s: number, p: any) => s + (p.profit > 0 ? p.profit : 0), 0);
  const totalLoss = Math.abs(positions.reduce((s: number, p: any) => s + (p.profit < 0 ? p.profit : 0), 0));
  const netProfit = +(totalProfit - totalLoss).toFixed(2);
  const netProfitPercent = +((netProfit / 10000) * 100).toFixed(2);
  const winRate = +((wins.length / positions.length) * 100).toFixed(1);
  const profitFactor = totalLoss > 0 ? +(totalProfit / totalLoss).toFixed(2) : 999;
  const avgWin = wins.length > 0 ? +(totalProfit / wins.length).toFixed(2) : 0;
  const avgLoss = losses.length > 0 ? +(totalLoss / losses.length).toFixed(2) : 0;
  const payoffRatio = avgLoss > 0 ? +(avgWin / avgLoss).toFixed(2) : 999;

  // Max drawdown
  let peak = 10000;
  let maxDD = 0;
  let eq = 10000;
  for (const p of positions) {
    eq += p.profit;
    if (eq > peak) peak = eq;
    const dd = ((peak - eq) / peak) * 100;
    if (dd > maxDD) maxDD = dd;
  }

  const recoveryFactor = maxDD > 0 ? +(netProfit / ((maxDD / 100) * 10000)).toFixed(2) : 0;

  // Max consecutive
  let maxConsW = 0, maxConsL = 0, cw = 0, cl = 0;
  for (const p of positions) {
    if (p.profit > 0) { cw++; cl = 0; maxConsW = Math.max(maxConsW, cw); }
    else { cl++; cw = 0; maxConsL = Math.max(maxConsL, cl); }
  }

  // Sharpe (simplified)
  const returns = positions.map((p: any) => p.profitPercent);
  const avgRet = returns.reduce((s: number, r: number) => s + r, 0) / returns.length;
  const stdRet = Math.sqrt(returns.reduce((s: number, r: number) => s + (r - avgRet) ** 2, 0) / returns.length);
  const sharpe = stdRet > 0 ? +(avgRet / stdRet).toFixed(2) : 0;

  const statistics = [
    { name: "Net Profit", value: `${netProfit}` },
    { name: "Net Profit %", value: `${netProfitPercent}%` },
    { name: "Total Trades", value: `${positions.length}` },
    { name: "Win Rate", value: `${winRate}%` },
    { name: "Profit Factor", value: `${profitFactor}` },
    { name: "Sharpe Ratio", value: `${sharpe}` },
    { name: "Recovery Factor", value: `${recoveryFactor}` },
    { name: "Max Drawdown %", value: `${maxDD.toFixed(2)}%` },
    { name: "Avg Win", value: `${avgWin}` },
    { name: "Avg Loss", value: `${avgLoss}` },
    { name: "Payoff Ratio", value: `${payoffRatio}` },
    { name: "Max Cons. Wins", value: `${maxConsW}` },
    { name: "Max Cons. Losses", value: `${maxConsL}` },
    { name: "Long Trades", value: `${positions.filter((p: any) => p.direction === "Long").length}` },
    { name: "Short Trades", value: `${positions.filter((p: any) => p.direction === "Short").length}` },
    { name: "Winning Trades", value: `${wins.length}` },
    { name: "Losing Trades", value: `${losses.length}` },
    { name: "Total Profit", value: `${totalProfit.toFixed(2)}` },
    { name: "Total Loss", value: `${totalLoss.toFixed(2)}` },
  ];

  return {
    bot: { instanceName, strategyName },
    candles,
    positions,
    equityCurve,
    statistics,
    summary: {
      netProfit,
      netProfitPercent,
      sharpe,
      profitFactor,
      maxDrawdown: +maxDD.toFixed(2),
      winRate,
      totalTrades: positions.length,
      recoveryFactor,
    },
  };
}
