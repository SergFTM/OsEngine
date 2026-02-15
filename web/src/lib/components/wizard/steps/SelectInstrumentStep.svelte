<script lang="ts">
  import { onMount } from 'svelte';
  import { locale } from '$lib/i18n/index.js';
  import { wizardData } from '$lib/stores/wizard.js';
  import { securities, loadSecurities } from '$lib/stores/market.js';
  import GlassCard from '$lib/components/ui/GlassCard.svelte';

  let search = $state('');

  onMount(() => {
    if ($wizardData.serverId) {
      loadSecurities($wizardData.serverId);
    }
  });

  const filtered = $derived(() => {
    if (!search) return $securities.slice(0, 50);
    const s = search.toLowerCase();
    return $securities.filter(sec => sec.name.toLowerCase().includes(s)).slice(0, 50);
  });

  function select(name: string) {
    wizardData.update(d => ({ ...d, selectedSecurity: name }));
  }
</script>

<div class="space-y-6 fade-in">
  <div class="text-center">
    <h2 class="text-2xl font-bold neon-text-green">
      {$locale === 'ru' ? 'Выберите инструмент' : 'Select an Instrument'}
    </h2>
    <p class="text-sm mt-1" style="color: var(--text-secondary);">
      {$locale === 'ru' ? 'Выберите торговую пару' : 'Choose a trading pair'}
    </p>
  </div>

  <!-- Search -->
  <div class="max-w-md mx-auto">
    <input
      type="text"
      bind:value={search}
      placeholder={$locale === 'ru' ? 'Поиск... (BTC, ETH...)' : 'Search... (BTC, ETH...)'}
      class="w-full px-4 py-3 rounded-lg text-sm outline-none"
      style="background: var(--bg-tertiary); border: 1px solid var(--border); color: var(--text-primary);"
    />
  </div>

  <!-- Instruments Grid -->
  <div class="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-[350px] overflow-auto p-1">
    {#each filtered() as sec}
      {@const selected = $wizardData.selectedSecurity === sec.name}
      <button
        onclick={() => select(sec.name)}
        class="px-4 py-3 rounded-lg text-sm text-left transition-all duration-300
               {selected ? 'neon-border-green' : 'glass glow-hover'}"
        style={selected ? 'background: rgba(0,229,160,0.08);' : ''}
      >
        <div class="font-medium" style="color: {selected ? 'var(--accent-green)' : 'var(--text-primary)'};">
          {sec.name}
        </div>
        {#if sec.nameClass}
          <div class="text-xs" style="color: var(--text-muted);">{sec.nameClass}</div>
        {/if}
      </button>
    {/each}
    {#if filtered().length === 0}
      <div class="col-span-3 text-center py-8" style="color: var(--text-muted);">
        {$locale === 'ru'
          ? 'Инструменты не найдены. Сначала подключите биржу.'
          : 'No instruments found. Connect an exchange first.'}
      </div>
    {/if}
  </div>
</div>
