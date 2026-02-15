<script lang="ts">
  import { locale } from '$lib/i18n/index.js';
  import GlassCard from '$lib/components/ui/GlassCard.svelte';
</script>

<div class="text-center space-y-8 fade-in">
  <!-- Animated Logo -->
  <div class="flex justify-center">
    <div class="w-24 h-24 rounded-2xl flex items-center justify-center float animated-border"
      style="background: var(--bg-secondary);">
      <span class="text-4xl font-black shimmer-text">Os</span>
    </div>
  </div>

  <div>
    <h1 class="text-3xl font-bold mb-3 shimmer-text">
      {$locale === 'ru' ? 'Добро пожаловать в OsEngine' : 'Welcome to OsEngine'}
    </h1>
    <p class="text-lg" style="color: var(--text-secondary);">
      {$locale === 'ru'
        ? 'AI-платформа для алготрейдинга. Давайте настроим вашего первого бота за несколько шагов.'
        : 'AI-powered algorithmic trading platform. Let\'s set up your first bot in a few steps.'}
    </p>
  </div>

  <div class="grid grid-cols-3 gap-4 max-w-xl mx-auto">
    <GlassCard variant="neon-blue" padding="p-4">
      <div class="text-2xl mb-2" style="text-shadow: 0 0 10px var(--neon-blue);">51+</div>
      <div class="text-xs" style="color: var(--text-secondary);">
        {$locale === 'ru' ? 'Бирж' : 'Exchanges'}
      </div>
    </GlassCard>
    <GlassCard variant="neon-green" padding="p-4">
      <div class="text-2xl mb-2" style="text-shadow: 0 0 10px var(--neon-green);">100+</div>
      <div class="text-xs" style="color: var(--text-secondary);">
        {$locale === 'ru' ? 'Стратегий' : 'Strategies'}
      </div>
    </GlassCard>
    <GlassCard variant="neon-purple" padding="p-4">
      <div class="text-2xl mb-2" style="text-shadow: 0 0 10px var(--neon-purple);">AI</div>
      <div class="text-xs" style="color: var(--text-secondary);">
        {$locale === 'ru' ? 'Анализ' : 'Analysis'}
      </div>
    </GlassCard>
  </div>
</div>
