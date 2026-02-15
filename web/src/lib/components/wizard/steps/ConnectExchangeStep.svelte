<script lang="ts">
  import { onMount } from 'svelte';
  import { locale } from '$lib/i18n/index.js';
  import { serverTypes, loadServerTypes } from '$lib/stores/servers.js';
  import { wizardData } from '$lib/stores/wizard.js';
  import ExchangeIcon from '$lib/components/ui/ExchangeIcon.svelte';
  import GlowBadge from '$lib/components/ui/GlowBadge.svelte';

  let category = $state('All');

  onMount(() => { loadServerTypes(); });

  const categories = $derived(() => {
    const cats = new Set($serverTypes.map(s => s.category));
    return ['All', ...Array.from(cats)];
  });

  const filtered = $derived(() => {
    if (category === 'All') return $serverTypes;
    return $serverTypes.filter(s => s.category === category);
  });

  function select(type: string, name: string) {
    wizardData.update(d => ({ ...d, selectedExchangeType: type, selectedExchangeName: name }));
  }
</script>

<div class="space-y-6 fade-in">
  <div class="text-center">
    <h2 class="text-2xl font-bold neon-text-blue">
      {$locale === 'ru' ? 'Выберите биржу' : 'Choose an Exchange'}
    </h2>
    <p class="text-sm mt-1" style="color: var(--text-secondary);">
      {$locale === 'ru' ? 'Выберите биржу для подключения' : 'Select the exchange you want to connect to'}
    </p>
  </div>

  <!-- Category Tabs -->
  <div class="flex gap-2 justify-center flex-wrap">
    {#each categories() as cat}
      <button
        onclick={() => category = cat}
        class="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-300"
        style={category === cat
          ? 'background: rgba(59,130,246,0.15); color: var(--accent-blue); border: 1px solid rgba(59,130,246,0.3); box-shadow: 0 0 8px rgba(59,130,246,0.2);'
          : 'background: var(--bg-tertiary); color: var(--text-secondary); border: 1px solid var(--border);'}
      >{cat}</button>
    {/each}
  </div>

  <!-- Exchange Grid -->
  <div class="grid grid-cols-3 md:grid-cols-4 gap-3 max-h-[400px] overflow-auto p-1">
    {#each filtered() as stype}
      {@const selected = $wizardData.selectedExchangeType === stype.type}
      <button
        onclick={() => select(stype.type, stype.name)}
        class="flex flex-col items-center gap-2 p-4 rounded-xl transition-all duration-300 text-center
               {selected ? 'animated-border' : 'glass glow-hover'}"
        style={selected ? 'z-index: 1;' : ''}
      >
        <ExchangeIcon type={stype.type} size="md" />
        <span class="text-xs font-medium truncate w-full" style="color: {selected ? 'var(--accent-blue)' : 'var(--text-primary)'};">
          {stype.name}
        </span>
        <GlowBadge color={stype.category === 'Crypto' ? 'cyan' : stype.category === 'Stock' ? 'blue' : 'purple'}>
          {stype.category}
        </GlowBadge>
      </button>
    {/each}
  </div>
</div>
