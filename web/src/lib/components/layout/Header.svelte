<script lang="ts">
  import { user } from '$lib/stores/auth.js';
  import { locale, t } from '$lib/i18n/index.js';
  import { startWizard } from '$lib/stores/wizard.js';

  function toggleLocale() {
    locale.update(l => l === 'ru' ? 'en' : 'ru');
  }
</script>

<header
  class="flex items-center justify-between h-14 px-6 glass-strong"
  style="border-bottom: 1px solid var(--border-glow);"
>
  <div class="flex items-center gap-3">
    <button
      onclick={startWizard}
      class="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-300 hover:scale-105"
      style="background: rgba(168,85,247,0.12); color: var(--accent-purple); border: 1px solid rgba(168,85,247,0.2);
             box-shadow: 0 0 8px rgba(168,85,247,0.15);"
    >
      <span style="text-shadow: 0 0 6px var(--neon-purple);">AI Wizard</span>
    </button>
  </div>

  <div class="flex items-center gap-4">
    <!-- Language toggle -->
    <button onclick={toggleLocale}
      class="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-300"
      style="background: var(--bg-tertiary); color: var(--text-secondary); border: 1px solid var(--border);">
      {$locale === 'ru' ? 'EN' : 'RU'}
    </button>

    <!-- User -->
    {#if $user}
      <div class="flex items-center gap-2">
        <div
          class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium"
          style="background: var(--gradient-blue); color: white; box-shadow: 0 0 10px var(--neon-blue);"
        >
          {$user.name?.[0] || $user.email[0]}
        </div>
        <span class="text-sm" style="color: var(--text-secondary);">
          {$user.name || $user.email}
        </span>
      </div>
    {/if}
  </div>
</header>
