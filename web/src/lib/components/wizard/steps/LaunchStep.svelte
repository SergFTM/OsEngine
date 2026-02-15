<script lang="ts">
  import { locale } from '$lib/i18n/index.js';
  import { wizardData, markWizardComplete } from '$lib/stores/wizard.js';
  import GlassCard from '$lib/components/ui/GlassCard.svelte';
  import NeonButton from '$lib/components/ui/NeonButton.svelte';
  import CelebrationEffect from '$lib/components/ui/CelebrationEffect.svelte';

  let launched = $state(false);
  let celebrating = $state(false);

  async function handleLaunch() {
    launched = true;
    celebrating = true;
    setTimeout(() => {
      celebrating = false;
      markWizardComplete();
    }, 3500);
  }
</script>

<CelebrationEffect active={celebrating} />

<div class="space-y-8 fade-in text-center max-w-lg mx-auto">
  {#if !launched}
    <div>
      <div class="w-20 h-20 mx-auto mb-4 rounded-2xl flex items-center justify-center float"
        style="background: var(--gradient-green); box-shadow: 0 0 30px var(--neon-green);">
        <svg class="w-10 h-10 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
        </svg>
      </div>
      <h2 class="text-2xl font-bold neon-text-green">
        {$locale === 'ru' ? 'Всё готово к запуску!' : 'Ready to Launch!'}
      </h2>
      <p class="text-sm mt-2" style="color: var(--text-secondary);">
        {$locale === 'ru' ? 'Проверьте конфигурацию и запустите бота' : 'Review your configuration and launch the bot'}
      </p>
    </div>

    <GlassCard variant="neon-green" padding="p-6">
      <div class="space-y-3 text-left">
        <div class="flex justify-between text-sm">
          <span style="color: var(--text-muted);">{$locale === 'ru' ? 'Биржа' : 'Exchange'}</span>
          <span class="font-medium">{$wizardData.selectedExchangeName || '—'}</span>
        </div>
        <div class="flex justify-between text-sm">
          <span style="color: var(--text-muted);">{$locale === 'ru' ? 'Инструмент' : 'Instrument'}</span>
          <span class="font-medium">{$wizardData.selectedSecurity || '—'}</span>
        </div>
        <div class="flex justify-between text-sm">
          <span style="color: var(--text-muted);">{$locale === 'ru' ? 'Стратегия' : 'Strategy'}</span>
          <span class="font-medium">{$wizardData.selectedStrategy || '—'}</span>
        </div>
        <div class="flex justify-between text-sm">
          <span style="color: var(--text-muted);">{$locale === 'ru' ? 'Имя бота' : 'Bot Name'}</span>
          <span class="font-medium">{$wizardData.botName || '—'}</span>
        </div>
      </div>
    </GlassCard>

    <NeonButton variant="success" size="lg" onclick={handleLaunch}>
      {$locale === 'ru' ? 'Запустить бота!' : 'Launch Bot!'}
    </NeonButton>
  {:else}
    <div class="space-y-4">
      <div class="w-20 h-20 mx-auto rounded-full flex items-center justify-center pulse-green"
        style="background: rgba(0,229,160,0.15);">
        <svg class="w-10 h-10" style="color: var(--accent-green);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M5 13l4 4L19 7"/>
        </svg>
      </div>
      <h2 class="text-2xl font-bold neon-text-green">
        {$locale === 'ru' ? 'Бот запущен!' : 'Bot Launched!'}
      </h2>
      <p class="text-sm" style="color: var(--text-secondary);">
        {$locale === 'ru' ? 'Перенаправляем на панель управления...' : 'Redirecting to dashboard...'}
      </p>
    </div>
  {/if}
</div>
