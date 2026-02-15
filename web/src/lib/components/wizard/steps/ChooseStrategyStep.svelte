<script lang="ts">
  import { onMount } from 'svelte';
  import { locale } from '$lib/i18n/index.js';
  import { wizardData } from '$lib/stores/wizard.js';
  import { strategies, loadStrategies } from '$lib/stores/bots.js';
  import GlassCard from '$lib/components/ui/GlassCard.svelte';
  import GlowBadge from '$lib/components/ui/GlowBadge.svelte';

  let search = $state('');

  onMount(() => { loadStrategies(); });

  const strategyCategories: Record<string, string[]> = {
    'Trend': ['SmaStochastic', 'MomentumMacd', 'ParabolicSarTrade', 'PriceChannelTrade', 'EnvelopTrend'],
    'Counter-Trend': ['StrategyBollinger', 'RsiContrtrend', 'ClusterCountertrend'],
    'Grid': ['GridBotClassic', 'GridSample'],
    'Arbitrage': ['PairTraderSimple', 'TwoLegArbitrage', 'IndexArbitrage'],
    'HFT': ['Fisher', 'HighFrequencyTrader', 'MarketDepthScreener'],
  };

  function getCategoryColor(cat: string): 'blue' | 'green' | 'purple' | 'cyan' | 'yellow' {
    const map: Record<string, 'blue' | 'green' | 'purple' | 'cyan' | 'yellow'> = {
      'Trend': 'blue', 'Counter-Trend': 'green', 'Grid': 'purple', 'Arbitrage': 'cyan', 'HFT': 'yellow'
    };
    return map[cat] || 'blue';
  }

  function getCategory(name: string): string {
    for (const [cat, names] of Object.entries(strategyCategories)) {
      if (names.some(n => name.includes(n))) return cat;
    }
    return 'Other';
  }

  const filtered = $derived(() => {
    const list = $strategies || [];
    if (!search) return list;
    const s = search.toLowerCase();
    return list.filter(st => st.name.toLowerCase().includes(s));
  });

  function select(name: string) {
    wizardData.update(d => ({ ...d, selectedStrategy: name }));
  }
</script>

<div class="space-y-6 fade-in">
  <div class="text-center">
    <h2 class="text-2xl font-bold neon-text-purple">
      {$locale === 'ru' ? 'Выберите стратегию' : 'Choose a Strategy'}
    </h2>
    <p class="text-sm mt-1" style="color: var(--text-secondary);">
      {$locale === 'ru' ? '100+ встроенных стратегий' : '100+ built-in strategies'}
    </p>
  </div>

  <!-- Search -->
  <div class="max-w-md mx-auto">
    <input
      type="text"
      bind:value={search}
      placeholder={$locale === 'ru' ? 'Поиск стратегии...' : 'Search strategy...'}
      class="w-full px-4 py-3 rounded-lg text-sm outline-none"
      style="background: var(--bg-tertiary); border: 1px solid var(--border); color: var(--text-primary);"
    />
  </div>

  <!-- Strategy Grid -->
  <div class="grid grid-cols-2 gap-3 max-h-[350px] overflow-auto p-1">
    {#each filtered() as strat}
      {@const selected = $wizardData.selectedStrategy === strat.name}
      {@const cat = getCategory(strat.name)}
      <button
        onclick={() => select(strat.name)}
        class="p-4 rounded-xl text-left transition-all duration-300
               {selected ? 'animated-border' : 'glass glow-hover'}"
      >
        <div class="flex items-center justify-between mb-2">
          <span class="text-sm font-medium" style="color: {selected ? 'var(--accent-purple)' : 'var(--text-primary)'};">
            {strat.name}
          </span>
        </div>
        <GlowBadge color={getCategoryColor(cat)}>{cat}</GlowBadge>
      </button>
    {/each}
  </div>
</div>
