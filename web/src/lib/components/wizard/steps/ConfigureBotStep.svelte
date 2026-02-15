<script lang="ts">
  import { locale } from '$lib/i18n/index.js';
  import { wizardData } from '$lib/stores/wizard.js';
  import GlassCard from '$lib/components/ui/GlassCard.svelte';

  let botName = $state($wizardData.botName || '');

  $effect(() => {
    wizardData.update(d => ({ ...d, botName }));
  });
</script>

<div class="space-y-6 fade-in max-w-lg mx-auto">
  <div class="text-center">
    <h2 class="text-2xl font-bold neon-text-cyan">
      {$locale === 'ru' ? 'Настройте бота' : 'Configure Your Bot'}
    </h2>
    <p class="text-sm mt-1" style="color: var(--text-secondary);">
      {$locale === 'ru' ? 'Дайте боту имя и проверьте настройки' : 'Name your bot and review settings'}
    </p>
  </div>

  <GlassCard variant="neon-cyan" padding="p-6">
    <div class="space-y-4">
      <div>
        <label class="block text-xs font-medium mb-2" style="color: var(--text-secondary);">
          {$locale === 'ru' ? 'Имя бота' : 'Bot Name'}
        </label>
        <input
          type="text"
          bind:value={botName}
          placeholder={$locale === 'ru' ? 'Например: MyBTC_Trader' : 'e.g., MyBTC_Trader'}
          class="w-full px-4 py-3 rounded-lg text-sm outline-none"
          style="background: var(--bg-primary); border: 1px solid var(--border); color: var(--text-primary);"
        />
      </div>

      <!-- Summary -->
      <div class="space-y-3 pt-4 border-t" style="border-color: var(--border);">
        <div class="flex justify-between text-sm">
          <span style="color: var(--text-muted);">{$locale === 'ru' ? 'Биржа' : 'Exchange'}</span>
          <span style="color: var(--text-primary);">{$wizardData.selectedExchangeName || '—'}</span>
        </div>
        <div class="flex justify-between text-sm">
          <span style="color: var(--text-muted);">{$locale === 'ru' ? 'Инструмент' : 'Instrument'}</span>
          <span style="color: var(--text-primary);">{$wizardData.selectedSecurity || '—'}</span>
        </div>
        <div class="flex justify-between text-sm">
          <span style="color: var(--text-muted);">{$locale === 'ru' ? 'Стратегия' : 'Strategy'}</span>
          <span style="color: var(--text-primary);">{$wizardData.selectedStrategy || '—'}</span>
        </div>
        <div class="flex justify-between text-sm">
          <span style="color: var(--text-muted);">API Keys</span>
          <span style="color: {$wizardData.apiKey ? 'var(--accent-green)' : 'var(--accent-red)'};">
            {$wizardData.apiKey ? 'Configured' : 'Not set'}
          </span>
        </div>
      </div>
    </div>
  </GlassCard>
</div>
