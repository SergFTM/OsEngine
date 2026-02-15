<script lang="ts">
  import { t, locale } from '$lib/i18n/index.js';
  import { user } from '$lib/stores/auth.js';
</script>

<div class="space-y-6">
  <h1 class="text-xl font-bold">{$t('settings.title')}</h1>

  <!-- Language -->
  <div class="rounded-xl p-5" style="background: var(--bg-secondary); border: 1px solid var(--border);">
    <h2 class="text-sm font-semibold mb-4">{$t('settings.language')}</h2>
    <div class="flex gap-2">
      <button onclick={() => locale.set('ru')}
        class="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        style="background: {$locale === 'ru' ? 'var(--accent-blue)' : 'var(--bg-tertiary)'}; color: {$locale === 'ru' ? 'white' : 'var(--text-secondary)'};">
        Русский
      </button>
      <button onclick={() => locale.set('en')}
        class="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        style="background: {$locale === 'en' ? 'var(--accent-blue)' : 'var(--bg-tertiary)'}; color: {$locale === 'en' ? 'white' : 'var(--text-secondary)'};">
        English
      </button>
    </div>
  </div>

  <!-- Profile -->
  <div class="rounded-xl p-5" style="background: var(--bg-secondary); border: 1px solid var(--border);">
    <h2 class="text-sm font-semibold mb-4">{$t('settings.profile')}</h2>
    {#if $user}
      <div class="space-y-3">
        <div>
          <label class="text-xs" style="color: var(--text-secondary);">{$t('auth.email')}</label>
          <div class="text-sm mt-0.5">{$user.email}</div>
        </div>
        {#if $user.name}
          <div>
            <label class="text-xs" style="color: var(--text-secondary);">{$t('auth.name')}</label>
            <div class="text-sm mt-0.5">{$user.name}</div>
          </div>
        {/if}
        <div>
          <label class="text-xs" style="color: var(--text-secondary);">{$t('settings.role')}</label>
          <div class="text-sm mt-0.5">{$user.role || 'TRADER'}</div>
        </div>
      </div>
    {/if}
  </div>

  <!-- API Info -->
  <div class="rounded-xl p-5" style="background: var(--bg-secondary); border: 1px solid var(--border);">
    <h2 class="text-sm font-semibold mb-4">{$t('settings.apiInfo')}</h2>
    <div class="space-y-2">
      <div class="flex items-center justify-between py-2 px-3 rounded-lg" style="background: var(--bg-tertiary);">
        <span class="text-xs" style="color: var(--text-secondary);">API URL</span>
        <span class="text-xs font-mono">http://localhost:3000</span>
      </div>
      <div class="flex items-center justify-between py-2 px-3 rounded-lg" style="background: var(--bg-tertiary);">
        <span class="text-xs" style="color: var(--text-secondary);">WebSocket</span>
        <span class="text-xs font-mono">ws://localhost:3000/ws</span>
      </div>
      <div class="flex items-center justify-between py-2 px-3 rounded-lg" style="background: var(--bg-tertiary);">
        <span class="text-xs" style="color: var(--text-secondary);">gRPC Engine</span>
        <span class="text-xs font-mono">localhost:5050</span>
      </div>
    </div>
  </div>
</div>
