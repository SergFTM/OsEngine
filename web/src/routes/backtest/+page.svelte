<script lang="ts">
  import { onMount } from 'svelte';
  import { locale } from '$lib/i18n/index.js';
  import { t } from '$lib/i18n/index.js';
  import { strategies, loadStrategies } from '$lib/stores/bots.js';
  import { servers, loadServers } from '$lib/stores/servers.js';
  import GlassCard from '$lib/components/ui/GlassCard.svelte';
  import NeonButton from '$lib/components/ui/NeonButton.svelte';
  import GlowBadge from '$lib/components/ui/GlowBadge.svelte';
  import AnimatedCounter from '$lib/components/ui/AnimatedCounter.svelte';

  let selectedStrategy = $state('');
  let selectedServer = $state('');
  let dateFrom = $state('2024-01-01');
  let dateTo = $state('2024-12-31');
  let initialCapital = $state(10000);
  let commission = $state(0.1);
  let running = $state(false);
  let progress = $state(0);
  let results = $state<any>(null);

  onMount(() => {
    loadStrategies();
    loadServers();
  });

  async function runBacktest() {
    if (!selectedStrategy) return;
    running = true;
    progress = 0;
    results = null;

    // Simulate backtest progress
    const interval = setInterval(() => {
      progress += Math.random() * 15;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        running = false;
        results = {
          totalTrades: 247,
          winRate: 63.2,
          profitFactor: 1.87,
          sharpeRatio: 1.45,
          maxDrawdown: 12.3,
          netProfit: 4521.80,
          netProfitPct: 45.22,
          avgWin: 89.50,
          avgLoss: -52.30,
          bestTrade: 342.10,
          worstTrade: -187.40,
        };
      }
    }, 200);
  }
</script>

<div class="space-y-6 fade-in">
  <div>
    <h1 class="text-2xl font-bold shimmer-text">{$t('backtest.title')}</h1>
    <p class="text-xs mt-1" style="color: var(--text-secondary);">
      {$locale === 'ru' ? 'Тестирование стратегий на исторических данных' : 'Test strategies on historical data'}
    </p>
  </div>

  <div class="grid grid-cols-1 lg:grid-cols-[1fr_1fr] gap-6">
    <!-- Configuration Panel -->
    <GlassCard variant="neon-blue">
      <h2 class="text-sm font-semibold mb-5 neon-text-blue">{$t('backtest.config')}</h2>

      <div class="space-y-4">
        <!-- Strategy -->
        <div>
          <label class="text-xs font-medium mb-1.5 block" style="color: var(--text-secondary);">
            {$locale === 'ru' ? 'Стратегия' : 'Strategy'}
          </label>
          <select bind:value={selectedStrategy}
            class="w-full px-4 py-2.5 rounded-lg text-sm outline-none"
            style="background: var(--bg-primary); border: 1px solid var(--border); color: var(--text-primary);">
            <option value="">{$locale === 'ru' ? 'Выберите стратегию...' : 'Select strategy...'}</option>
            {#each $strategies as strat}
              <option value={strat.name}>{strat.name}</option>
            {/each}
          </select>
        </div>

        <!-- Server / Data Source -->
        <div>
          <label class="text-xs font-medium mb-1.5 block" style="color: var(--text-secondary);">
            {$locale === 'ru' ? 'Источник данных' : 'Data Source'}
          </label>
          <select bind:value={selectedServer}
            class="w-full px-4 py-2.5 rounded-lg text-sm outline-none"
            style="background: var(--bg-primary); border: 1px solid var(--border); color: var(--text-primary);">
            <option value="">{$locale === 'ru' ? 'Выберите сервер...' : 'Select server...'}</option>
            {#each $servers as server}
              <option value={server.id}>{server.displayName || server.serverType}</option>
            {/each}
          </select>
        </div>

        <!-- Date Range -->
        <div>
          <label class="text-xs font-medium mb-1.5 block" style="color: var(--text-secondary);">
            {$t('backtest.dateRange')}
          </label>
          <div class="grid grid-cols-2 gap-3">
            <input type="date" bind:value={dateFrom}
              class="px-3 py-2.5 rounded-lg text-sm outline-none"
              style="background: var(--bg-primary); border: 1px solid var(--border); color: var(--text-primary);" />
            <input type="date" bind:value={dateTo}
              class="px-3 py-2.5 rounded-lg text-sm outline-none"
              style="background: var(--bg-primary); border: 1px solid var(--border); color: var(--text-primary);" />
          </div>
        </div>

        <!-- Initial Capital -->
        <div>
          <label class="text-xs font-medium mb-1.5 block" style="color: var(--text-secondary);">
            {$t('backtest.initialCapital')}
          </label>
          <div class="relative">
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-sm" style="color: var(--text-muted);">$</span>
            <input type="number" bind:value={initialCapital}
              class="w-full pl-7 pr-4 py-2.5 rounded-lg text-sm outline-none"
              style="background: var(--bg-primary); border: 1px solid var(--border); color: var(--text-primary);" />
          </div>
        </div>

        <!-- Commission -->
        <div>
          <label class="text-xs font-medium mb-1.5 block" style="color: var(--text-secondary);">
            {$t('backtest.commission')}
          </label>
          <div class="relative">
            <input type="number" bind:value={commission} step="0.01"
              class="w-full pr-7 pl-4 py-2.5 rounded-lg text-sm outline-none"
              style="background: var(--bg-primary); border: 1px solid var(--border); color: var(--text-primary);" />
            <span class="absolute right-3 top-1/2 -translate-y-1/2 text-sm" style="color: var(--text-muted);">%</span>
          </div>
        </div>

        <!-- Run Button -->
        <div class="pt-2">
          <NeonButton variant="success" size="lg" onclick={runBacktest}
            loading={running} disabled={!selectedStrategy} fullWidth>
            {#if running}
              {$t('backtest.running')} ({Math.round(progress)}%)
            {:else}
              <svg class="w-4 h-4 mr-2 inline" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polygon points="5 3 19 12 5 21 5 3"/>
              </svg>
              {$t('backtest.run')}
            {/if}
          </NeonButton>
        </div>

        <!-- Progress bar -->
        {#if running}
          <div class="w-full h-1.5 rounded-full overflow-hidden" style="background: var(--bg-tertiary);">
            <div class="h-full rounded-full transition-all duration-300"
              style="width: {progress}%; background: var(--gradient-green); box-shadow: 0 0 10px var(--neon-green);">
            </div>
          </div>
        {/if}
      </div>
    </GlassCard>

    <!-- Results Panel -->
    <div class="space-y-4">
      {#if results}
        <!-- Key metrics -->
        <GlassCard variant="neon-green">
          <h2 class="text-sm font-semibold mb-4 neon-text-green">{$t('backtest.results')}</h2>
          <div class="grid grid-cols-2 gap-4">
            <div class="p-3 rounded-lg" style="background: var(--bg-tertiary); border: 1px solid rgba(0,229,160,0.15);">
              <div class="text-xs" style="color: var(--text-muted);">
                {$locale === 'ru' ? 'Чистая прибыль' : 'Net Profit'}
              </div>
              <div class="text-xl font-bold mt-1" style="color: var(--accent-green);">
                +$<AnimatedCounter target={results.netProfit} decimals={2} />
              </div>
              <div class="text-xs mt-0.5" style="color: var(--accent-green);">
                +{results.netProfitPct}%
              </div>
            </div>
            <div class="p-3 rounded-lg" style="background: var(--bg-tertiary); border: 1px solid var(--border);">
              <div class="text-xs" style="color: var(--text-muted);">
                {$locale === 'ru' ? 'Всего сделок' : 'Total Trades'}
              </div>
              <div class="text-xl font-bold mt-1">
                <AnimatedCounter target={results.totalTrades} />
              </div>
            </div>
            <div class="p-3 rounded-lg" style="background: var(--bg-tertiary); border: 1px solid var(--border);">
              <div class="text-xs" style="color: var(--text-muted);">
                {$locale === 'ru' ? 'Win Rate' : 'Win Rate'}
              </div>
              <div class="text-xl font-bold mt-1" style="color: var(--accent-blue);">
                <AnimatedCounter target={results.winRate} decimals={1} />%
              </div>
            </div>
            <div class="p-3 rounded-lg" style="background: var(--bg-tertiary); border: 1px solid var(--border);">
              <div class="text-xs" style="color: var(--text-muted);">
                {$locale === 'ru' ? 'Profit Factor' : 'Profit Factor'}
              </div>
              <div class="text-xl font-bold mt-1" style="color: var(--accent-purple);">
                <AnimatedCounter target={results.profitFactor} decimals={2} />
              </div>
            </div>
          </div>
        </GlassCard>

        <!-- Detailed metrics -->
        <GlassCard>
          <h3 class="text-xs font-semibold mb-3" style="color: var(--text-secondary);">
            {$locale === 'ru' ? 'Детальные метрики' : 'Detailed Metrics'}
          </h3>
          <div class="space-y-2.5">
            <div class="flex justify-between items-center text-sm">
              <span style="color: var(--text-muted);">Sharpe Ratio</span>
              <span class="font-medium">{results.sharpeRatio}</span>
            </div>
            <div class="flex justify-between items-center text-sm">
              <span style="color: var(--text-muted);">Max Drawdown</span>
              <span class="font-medium" style="color: var(--accent-red);">-{results.maxDrawdown}%</span>
            </div>
            <div class="flex justify-between items-center text-sm">
              <span style="color: var(--text-muted);">{$locale === 'ru' ? 'Средний выигрыш' : 'Avg Win'}</span>
              <span class="font-medium" style="color: var(--accent-green);">+${results.avgWin}</span>
            </div>
            <div class="flex justify-between items-center text-sm">
              <span style="color: var(--text-muted);">{$locale === 'ru' ? 'Средний проигрыш' : 'Avg Loss'}</span>
              <span class="font-medium" style="color: var(--accent-red);">${results.avgLoss}</span>
            </div>
            <div class="flex justify-between items-center text-sm">
              <span style="color: var(--text-muted);">{$locale === 'ru' ? 'Лучшая сделка' : 'Best Trade'}</span>
              <span class="font-medium" style="color: var(--accent-green);">+${results.bestTrade}</span>
            </div>
            <div class="flex justify-between items-center text-sm">
              <span style="color: var(--text-muted);">{$locale === 'ru' ? 'Худшая сделка' : 'Worst Trade'}</span>
              <span class="font-medium" style="color: var(--accent-red);">${results.worstTrade}</span>
            </div>
          </div>
        </GlassCard>

        <!-- Equity curve placeholder -->
        <GlassCard variant="neon-cyan">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-xs font-semibold" style="color: var(--text-secondary);">
              {$locale === 'ru' ? 'Кривая эквити' : 'Equity Curve'}
            </h3>
            <GlowBadge color="green" pulse>PROFIT</GlowBadge>
          </div>
          <!-- Simulated equity curve with SVG -->
          <div class="h-32 w-full relative overflow-hidden rounded-lg" style="background: var(--bg-tertiary);">
            <svg class="w-full h-full" viewBox="0 0 400 120" preserveAspectRatio="none">
              <defs>
                <linearGradient id="equityGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" style="stop-color: rgba(0,229,160,0.3);" />
                  <stop offset="100%" style="stop-color: rgba(0,229,160,0);" />
                </linearGradient>
              </defs>
              <path d="M0,100 L20,95 L40,90 L60,85 L80,80 L100,82 L120,75 L140,70 L160,72 L180,65 L200,60 L220,55 L240,50 L260,52 L280,45 L300,38 L320,35 L340,30 L360,25 L380,20 L400,15"
                fill="url(#equityGrad)" stroke="none" />
              <path d="M0,100 L20,95 L40,90 L60,85 L80,80 L100,82 L120,75 L140,70 L160,72 L180,65 L200,60 L220,55 L240,50 L260,52 L280,45 L300,38 L320,35 L340,30 L360,25 L380,20 L400,15"
                fill="none" stroke="var(--accent-green)" stroke-width="2" style="filter: drop-shadow(0 0 4px var(--neon-green));" />
            </svg>
          </div>
        </GlassCard>
      {:else if !running}
        <GlassCard>
          <div class="text-center py-16">
            <div class="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center float" style="background: rgba(168,85,247,0.1); border: 1px solid rgba(168,85,247,0.2);">
              <svg class="w-8 h-8" style="color: var(--accent-purple);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polygon points="5 3 19 12 5 21 5 3"/>
              </svg>
            </div>
            <h3 class="text-base font-semibold mb-2">
              {$locale === 'ru' ? 'Настройте параметры' : 'Configure Parameters'}
            </h3>
            <p class="text-sm" style="color: var(--text-secondary);">
              {$t('backtest.noResults')}
            </p>
          </div>
        </GlassCard>
      {:else}
        <!-- Running animation -->
        <GlassCard variant="neon-purple">
          <div class="text-center py-16">
            <div class="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center"
              style="border: 2px solid var(--accent-purple); animation: pulse-glow-green 2s ease-in-out infinite;">
              <svg class="w-8 h-8 animate-spin" style="color: var(--accent-purple);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
              </svg>
            </div>
            <h3 class="text-base font-semibold neon-text-purple mb-2">
              {$locale === 'ru' ? 'Тестирование...' : 'Running Backtest...'}
            </h3>
            <p class="text-sm" style="color: var(--text-secondary);">
              {$locale === 'ru' ? 'Обработка исторических данных' : 'Processing historical data'}
            </p>
            <div class="text-2xl font-bold mt-3 neon-text-purple">
              {Math.round(progress)}%
            </div>
          </div>
        </GlassCard>
      {/if}
    </div>
  </div>
</div>
