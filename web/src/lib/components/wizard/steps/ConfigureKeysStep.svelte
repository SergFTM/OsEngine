<script lang="ts">
  import { locale } from '$lib/i18n/index.js';
  import { wizardData } from '$lib/stores/wizard.js';
  import GlassCard from '$lib/components/ui/GlassCard.svelte';
  import ExchangeIcon from '$lib/components/ui/ExchangeIcon.svelte';

  let apiKey = $state($wizardData.apiKey);
  let secretKey = $state($wizardData.secretKey);

  $effect(() => {
    wizardData.update(d => ({ ...d, apiKey, secretKey }));
  });

  const hasKeys = $derived(apiKey.length > 5 && secretKey.length > 5);
</script>

<div class="space-y-6 fade-in max-w-lg mx-auto">
  <div class="text-center">
    <h2 class="text-2xl font-bold neon-text-cyan">
      {$locale === 'ru' ? 'Вставьте API ключи' : 'Insert API Keys'}
    </h2>
    <p class="text-sm mt-1" style="color: var(--text-secondary);">
      {$locale === 'ru' ? 'Введите ключи от вашей биржи' : 'Enter your exchange API keys'}
    </p>
  </div>

  <!-- Exchange indicator -->
  {#if $wizardData.selectedExchangeType}
    <div class="flex items-center justify-center gap-3">
      <ExchangeIcon type={$wizardData.selectedExchangeType} size="sm" />
      <span class="text-sm font-medium">{$wizardData.selectedExchangeName}</span>
    </div>
  {/if}

  <!-- Key Input Cards -->
  <GlassCard variant={hasKeys ? 'neon-green' : 'neon-blue'} padding="p-6">
    <div class="space-y-4">
      <!-- API Key -->
      <div>
        <label class="block text-xs font-medium mb-2" style="color: var(--text-secondary);">
          <svg class="inline w-3.5 h-3.5 mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 11-7.778 7.778 5.5 5.5 0 017.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>
          </svg>
          API Key
        </label>
        <input
          type="text"
          bind:value={apiKey}
          placeholder="Paste your API key here..."
          class="w-full px-4 py-3 rounded-lg text-sm outline-none transition-all duration-300"
          style="background: var(--bg-primary); border: 1px solid {apiKey.length > 5 ? 'rgba(0,229,160,0.3)' : 'var(--border)'}; color: var(--text-primary);
                 box-shadow: {apiKey.length > 5 ? '0 0 8px rgba(0,229,160,0.15)' : 'none'};"
        />
      </div>

      <!-- Secret Key -->
      <div>
        <label class="block text-xs font-medium mb-2" style="color: var(--text-secondary);">
          <svg class="inline w-3.5 h-3.5 mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
          </svg>
          Secret Key
        </label>
        <input
          type="password"
          bind:value={secretKey}
          placeholder="Paste your secret key here..."
          class="w-full px-4 py-3 rounded-lg text-sm outline-none transition-all duration-300"
          style="background: var(--bg-primary); border: 1px solid {secretKey.length > 5 ? 'rgba(0,229,160,0.3)' : 'var(--border)'}; color: var(--text-primary);
                 box-shadow: {secretKey.length > 5 ? '0 0 8px rgba(0,229,160,0.15)' : 'none'};"
        />
      </div>

      <!-- Lock status -->
      <div class="flex items-center justify-center gap-2 pt-2">
        <div class="w-8 h-8 rounded-full flex items-center justify-center transition-all duration-500"
          style={hasKeys
            ? 'background: rgba(0,229,160,0.15); color: var(--accent-green); box-shadow: 0 0 12px rgba(0,229,160,0.3);'
            : 'background: var(--bg-tertiary); color: var(--text-muted);'}>
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            {#if hasKeys}
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
            {:else}
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 019.9-1"/>
            {/if}
          </svg>
        </div>
        <span class="text-xs" style="color: {hasKeys ? 'var(--accent-green)' : 'var(--text-muted)'};">
          {hasKeys
            ? ($locale === 'ru' ? 'Ключи введены' : 'Keys entered')
            : ($locale === 'ru' ? 'Введите оба ключа' : 'Enter both keys')}
        </span>
      </div>
    </div>
  </GlassCard>

  <!-- Warning -->
  <div class="text-center">
    <p class="text-xs" style="color: var(--accent-yellow); text-shadow: 0 0 4px rgba(251,191,36,0.3);">
      {$locale === 'ru'
        ? 'API ключи хранятся только локально. Используйте ключи без права на вывод средств.'
        : 'API keys are stored locally only. Use keys without withdrawal permissions.'}
    </p>
  </div>
</div>
