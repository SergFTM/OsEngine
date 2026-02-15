<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { page } from '$app/stores';
  import { goto } from '$app/navigation';
  import { t } from '$lib/i18n/index.js';
  import {
    botAnalysis, analysisLoading, loadBotAnalysis,
    type BotAnalysis, type BotPosition
  } from '$lib/stores/bots.js';
  import {
    createChart, CandlestickSeries, HistogramSeries, LineSeries,
    createSeriesMarkers,
    ColorType, type IChartApi, type ISeriesApi
  } from 'lightweight-charts';

  let botId = $derived($page.params.id ?? '');

  // Chart refs
  let chartContainer: HTMLDivElement;
  let equityContainer: HTMLDivElement;
  let chart: IChartApi | null = null;
  let equityChart: IChartApi | null = null;
  let activeTab = $state<'summary' | 'statistics' | 'positions'>('summary');
  let loading = $state(true);

  onMount(async () => {
    await loadBotAnalysis(botId);
    loading = false;
    // Wait for DOM to render
    setTimeout(() => {
      if ($botAnalysis) {
        initMainChart($botAnalysis);
        initEquityChart($botAnalysis);
      }
    }, 50);
  });

  onDestroy(() => {
    chart?.remove();
    equityChart?.remove();
  });

  function initMainChart(data: BotAnalysis) {
    if (!chartContainer || !data.candles.length) return;
    chart?.remove();

    chart = createChart(chartContainer, {
      layout: {
        background: { type: ColorType.Solid, color: '#0f1117' },
        textColor: '#8b8fa3',
      },
      grid: {
        vertLines: { color: '#1a1d29' },
        horzLines: { color: '#1a1d29' },
      },
      crosshair: {
        vertLine: { color: '#3b82f6', width: 1, style: 2 },
        horzLine: { color: '#3b82f6', width: 1, style: 2 },
      },
      rightPriceScale: { borderColor: '#2d3148' },
      timeScale: { borderColor: '#2d3148', timeVisible: true, secondsVisible: false },
      width: chartContainer.clientWidth,
      height: chartContainer.clientHeight,
    });

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#00c896',
      downColor: '#ff4d6a',
      borderUpColor: '#00c896',
      borderDownColor: '#ff4d6a',
      wickUpColor: '#00c896',
      wickDownColor: '#ff4d6a',
    });

    const volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: { type: 'volume' },
      priceScaleId: 'volume',
    });
    chart.priceScale('volume').applyOptions({
      scaleMargins: { top: 0.85, bottom: 0 },
    });

    candleSeries.setData(data.candles.map(c => ({
      time: c.time as any,
      open: c.open,
      high: c.high,
      low: c.low,
      close: c.close,
    })));

    volumeSeries.setData(data.candles.map(c => ({
      time: c.time as any,
      value: c.volume,
      color: c.close >= c.open ? 'rgba(0,200,150,0.2)' : 'rgba(255,77,106,0.2)',
    })));

    // Add trade markers
    const markers: any[] = [];
    for (const pos of data.positions) {
      // Entry marker
      markers.push({
        time: pos.openTimeUnix as any,
        position: pos.direction === 'Long' ? 'belowBar' : 'aboveBar',
        color: pos.direction === 'Long' ? '#00c896' : '#ff4d6a',
        shape: pos.direction === 'Long' ? 'arrowUp' : 'arrowDown',
        text: `${pos.direction === 'Long' ? 'B' : 'S'} ${pos.volume}`,
      });
      // Exit marker
      markers.push({
        time: pos.closeTimeUnix as any,
        position: pos.profit >= 0 ? 'aboveBar' : 'belowBar',
        color: pos.profit >= 0 ? '#00c896' : '#ff4d6a',
        shape: 'circle',
        text: `${pos.profit >= 0 ? '+' : ''}${pos.profit.toFixed(0)}`,
      });
    }
    markers.sort((a: any, b: any) => a.time - b.time);
    createSeriesMarkers(candleSeries, markers);
    chart.timeScale().fitContent();
  }

  function initEquityChart(data: BotAnalysis) {
    if (!equityContainer || !data.equityCurve.length) return;
    equityChart?.remove();

    equityChart = createChart(equityContainer, {
      layout: {
        background: { type: ColorType.Solid, color: '#0f1117' },
        textColor: '#8b8fa3',
      },
      grid: {
        vertLines: { color: '#1a1d29' },
        horzLines: { color: '#1a1d29' },
      },
      rightPriceScale: { borderColor: '#2d3148' },
      timeScale: { borderColor: '#2d3148', timeVisible: true },
      width: equityContainer.clientWidth,
      height: equityContainer.clientHeight,
    });

    const equitySeries = equityChart.addSeries(LineSeries, {
      color: '#3b82f6',
      lineWidth: 2,
      priceFormat: { type: 'price', precision: 2, minMove: 0.01 },
    });

    equitySeries.setData(data.equityCurve.map(p => ({
      time: p.time as any,
      value: p.value,
    })));

    // Add per-trade profit bars
    const profitSeries = equityChart.addSeries(HistogramSeries, {
      priceScaleId: 'profit',
      priceFormat: { type: 'price', precision: 2, minMove: 0.01 },
    });
    equityChart.priceScale('profit').applyOptions({
      scaleMargins: { top: 0.7, bottom: 0 },
    });

    profitSeries.setData(data.positions.map(p => ({
      time: p.closeTimeUnix as any,
      value: p.profit,
      color: p.profit >= 0 ? 'rgba(0,200,150,0.6)' : 'rgba(255,77,106,0.6)',
    })));

    equityChart.timeScale().fitContent();
  }

  function handleResize() {
    if (chart && chartContainer) {
      chart.applyOptions({ width: chartContainer.clientWidth, height: chartContainer.clientHeight });
    }
    if (equityChart && equityContainer) {
      equityChart.applyOptions({ width: equityContainer.clientWidth, height: equityContainer.clientHeight });
    }
  }

  async function handleRefresh() {
    loading = true;
    await loadBotAnalysis(botId);
    loading = false;
    if ($botAnalysis) {
      setTimeout(() => {
        initMainChart($botAnalysis!);
        initEquityChart($botAnalysis!);
      }, 50);
    }
  }

  // Listen for resize
  $effect(() => {
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }
  });

  function formatProfit(val: number): string {
    return val >= 0 ? `+${val.toFixed(2)}` : val.toFixed(2);
  }

  function profitColor(val: number): string {
    return val >= 0 ? 'var(--accent-green)' : 'var(--accent-red)';
  }
</script>

<div class="flex flex-col h-full gap-3 -m-6">
  <!-- Header Bar -->
  <div class="flex items-center gap-3 px-4 py-3 border-b" style="background: var(--bg-secondary); border-color: var(--border);">
    <button onclick={() => goto('/bots')}
      class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-colors hover:opacity-80"
      style="background: var(--bg-tertiary); color: var(--text-secondary);">
      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M19 12H5M12 19l-7-7 7-7"/>
      </svg>
      {$t('bots.analyzer.back')}
    </button>

    <div class="h-5 w-px" style="background: var(--border);"></div>

    {#if $botAnalysis}
      <div class="flex items-center gap-2">
        <span class="font-semibold text-sm">{$botAnalysis.bot.instanceName}</span>
        <span class="text-xs px-2 py-0.5 rounded" style="background: var(--bg-tertiary); color: var(--text-secondary);">
          {$botAnalysis.bot.strategyName}
        </span>
      </div>
    {/if}

    <div class="flex-1"></div>

    <span class="text-sm font-medium" style="color: var(--accent-blue);">
      {$t('bots.analyzer.title')}
    </span>

    <button onclick={handleRefresh}
      disabled={loading}
      class="px-3 py-1.5 rounded-lg text-sm font-medium disabled:opacity-50 transition-colors"
      style="background: var(--accent-blue); color: white;">
      {loading ? '...' : $t('bots.analyzer.refresh')}
    </button>
  </div>

  {#if loading || $analysisLoading}
    <div class="flex-1 flex items-center justify-center">
      <div class="text-sm" style="color: var(--text-secondary);">{$t('common.loading')}</div>
    </div>
  {:else if !$botAnalysis}
    <div class="flex-1 flex items-center justify-center">
      <div class="text-sm" style="color: var(--text-secondary);">{$t('common.noData')}</div>
    </div>
  {:else}
    <!-- Main content -->
    <div class="flex-1 grid grid-cols-[1fr_380px] gap-1 min-h-0 px-1 pb-1">

      <!-- Left: Charts -->
      <div class="flex flex-col gap-1 min-h-0">
        <!-- Candle chart with markers -->
        <div class="flex-[3] rounded-lg overflow-hidden min-h-[200px]"
          style="background: var(--bg-secondary); border: 1px solid var(--border);">
          <div class="w-full h-full" bind:this={chartContainer}></div>
        </div>

        <!-- Equity curve -->
        <div class="flex-[1] rounded-lg overflow-hidden min-h-[120px]"
          style="background: var(--bg-secondary); border: 1px solid var(--border);">
          <div class="w-full h-full" bind:this={equityContainer}></div>
        </div>
      </div>

      <!-- Right: Stats Panel -->
      <div class="flex flex-col rounded-lg overflow-hidden min-h-0"
        style="background: var(--bg-secondary); border: 1px solid var(--border);">

        <!-- Tab buttons -->
        <div class="flex border-b" style="border-color: var(--border);">
          {#each ['summary', 'statistics', 'positions'] as tab}
            <button
              onclick={() => activeTab = tab as any}
              class="flex-1 py-2.5 text-xs font-medium transition-colors"
              style="color: {activeTab === tab ? 'var(--accent-blue)' : 'var(--text-secondary)'};
                     border-bottom: 2px solid {activeTab === tab ? 'var(--accent-blue)' : 'transparent'};">
              {$t(`bots.analyzer.${tab}`)}
            </button>
          {/each}
        </div>

        <!-- Tab content -->
        <div class="flex-1 overflow-y-auto p-3">

          {#if activeTab === 'summary'}
            <!-- Summary Cards -->
            <div class="grid grid-cols-2 gap-2">
              <div class="rounded-lg p-3" style="background: var(--bg-tertiary);">
                <div class="text-[10px] mb-1" style="color: var(--text-secondary);">{$t('bots.analyzer.netProfit')}</div>
                <div class="text-lg font-bold" style="color: {profitColor($botAnalysis.summary.netProfit)};">
                  {formatProfit($botAnalysis.summary.netProfit)}
                </div>
              </div>
              <div class="rounded-lg p-3" style="background: var(--bg-tertiary);">
                <div class="text-[10px] mb-1" style="color: var(--text-secondary);">{$t('bots.analyzer.netProfitPercent')}</div>
                <div class="text-lg font-bold" style="color: {profitColor($botAnalysis.summary.netProfitPercent)};">
                  {formatProfit($botAnalysis.summary.netProfitPercent)}%
                </div>
              </div>
              <div class="rounded-lg p-3" style="background: var(--bg-tertiary);">
                <div class="text-[10px] mb-1" style="color: var(--text-secondary);">{$t('bots.analyzer.sharpe')}</div>
                <div class="text-lg font-bold">{$botAnalysis.summary.sharpe}</div>
              </div>
              <div class="rounded-lg p-3" style="background: var(--bg-tertiary);">
                <div class="text-[10px] mb-1" style="color: var(--text-secondary);">{$t('bots.analyzer.profitFactor')}</div>
                <div class="text-lg font-bold">{$botAnalysis.summary.profitFactor}</div>
              </div>
              <div class="rounded-lg p-3" style="background: var(--bg-tertiary);">
                <div class="text-[10px] mb-1" style="color: var(--text-secondary);">{$t('bots.analyzer.maxDrawdown')}</div>
                <div class="text-lg font-bold" style="color: var(--accent-red);">
                  {$botAnalysis.summary.maxDrawdown}%
                </div>
              </div>
              <div class="rounded-lg p-3" style="background: var(--bg-tertiary);">
                <div class="text-[10px] mb-1" style="color: var(--text-secondary);">{$t('bots.analyzer.winRate')}</div>
                <div class="text-lg font-bold">{$botAnalysis.summary.winRate}%</div>
              </div>
              <div class="rounded-lg p-3" style="background: var(--bg-tertiary);">
                <div class="text-[10px] mb-1" style="color: var(--text-secondary);">{$t('bots.analyzer.totalTrades')}</div>
                <div class="text-lg font-bold">{$botAnalysis.summary.totalTrades}</div>
              </div>
              <div class="rounded-lg p-3" style="background: var(--bg-tertiary);">
                <div class="text-[10px] mb-1" style="color: var(--text-secondary);">{$t('bots.analyzer.recoveryFactor')}</div>
                <div class="text-lg font-bold">{$botAnalysis.summary.recoveryFactor}</div>
              </div>
            </div>

            <!-- Win/Loss visual bar -->
            {#if $botAnalysis.summary.totalTrades > 0}
              <div class="mt-4">
                <div class="flex items-center justify-between text-[10px] mb-1" style="color: var(--text-secondary);">
                  <span>{$t('bots.analyzer.winRate')}</span>
                  <span>{$botAnalysis.summary.winRate}%</span>
                </div>
                <div class="h-2 rounded-full overflow-hidden flex" style="background: var(--bg-tertiary);">
                  <div class="h-full rounded-l-full" style="width: {$botAnalysis.summary.winRate}%; background: var(--accent-green);"></div>
                  <div class="h-full rounded-r-full" style="width: {100 - $botAnalysis.summary.winRate}%; background: var(--accent-red);"></div>
                </div>
              </div>
            {/if}

          {:else if activeTab === 'statistics'}
            <!-- Statistics Table -->
            <table class="w-full text-xs">
              <thead>
                <tr class="border-b" style="border-color: var(--border);">
                  <th class="text-left py-2 font-medium" style="color: var(--text-secondary);">{$t('bots.analyzer.parameter')}</th>
                  <th class="text-right py-2 font-medium" style="color: var(--text-secondary);">{$t('bots.analyzer.value')}</th>
                </tr>
              </thead>
              <tbody>
                {#each $botAnalysis.statistics as stat, i}
                  <tr class="border-b" style="border-color: {i % 2 === 0 ? 'transparent' : 'var(--border)'}; background: {i % 2 === 0 ? 'var(--bg-tertiary)' : 'transparent'};">
                    <td class="py-2 px-2" style="color: var(--text-secondary);">{stat.name}</td>
                    <td class="py-2 px-2 text-right font-medium">{stat.value}</td>
                  </tr>
                {/each}
              </tbody>
            </table>

          {:else if activeTab === 'positions'}
            <!-- Positions Table -->
            {#if $botAnalysis.positions.length === 0}
              <div class="text-center py-8 text-sm" style="color: var(--text-secondary);">
                {$t('bots.analyzer.noPositions')}
              </div>
            {:else}
              <div class="space-y-2">
                {#each $botAnalysis.positions as pos}
                  <div class="rounded-lg p-3 text-xs" style="background: var(--bg-tertiary); border-left: 3px solid {pos.profit >= 0 ? 'var(--accent-green)' : 'var(--accent-red)'};">
                    <div class="flex items-center justify-between mb-1.5">
                      <span class="font-medium px-1.5 py-0.5 rounded text-[10px]"
                        style="background: {pos.direction === 'Long' ? 'rgba(0,200,150,0.15)' : 'rgba(255,77,106,0.15)'}; color: {pos.direction === 'Long' ? 'var(--accent-green)' : 'var(--accent-red)'};">
                        {pos.direction}
                      </span>
                      <span class="font-bold" style="color: {profitColor(pos.profit)};">
                        {formatProfit(pos.profit)}
                      </span>
                    </div>
                    <div class="grid grid-cols-2 gap-x-3 gap-y-0.5" style="color: var(--text-secondary);">
                      <span>{$t('bots.analyzer.entryPrice')}: <span style="color: var(--text-primary);">{pos.entryPrice}</span></span>
                      <span>{$t('bots.analyzer.exitPrice')}: <span style="color: var(--text-primary);">{pos.exitPrice}</span></span>
                      <span>{$t('bots.analyzer.volume')}: <span style="color: var(--text-primary);">{pos.volume}</span></span>
                      <span>P&L%: <span style="color: {profitColor(pos.profitPercent)};">{formatProfit(pos.profitPercent)}%</span></span>
                    </div>
                    <div class="mt-1 text-[10px]" style="color: var(--text-secondary);">
                      {pos.openTime.replace('T', ' ').slice(0, 19)} &rarr; {pos.closeTime.replace('T', ' ').slice(0, 19)}
                    </div>
                  </div>
                {/each}
              </div>
            {/if}
          {/if}
        </div>
      </div>
    </div>
  {/if}
</div>
