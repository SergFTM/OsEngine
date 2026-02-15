<script lang="ts">
  import { page } from '$app/stores';
  import { t } from '$lib/i18n/index.js';
  import { logout } from '$lib/stores/auth.js';
  import { goto } from '$app/navigation';

  const navItems = [
    { path: '/dashboard', icon: 'grid', key: 'nav.dashboard' },
    { path: '/trading', icon: 'chart', key: 'nav.trading' },
    { path: '/portfolio', icon: 'wallet', key: 'nav.portfolio' },
    { path: '/bots', icon: 'bot', key: 'nav.bots' },
    { path: '/servers', icon: 'server', key: 'nav.servers' },
    { path: '/strategies', icon: 'nodes', key: 'nav.strategies' },
    { path: '/ai', icon: 'ai', key: 'nav.ai' },
    { path: '/backtest', icon: 'backtest', key: 'nav.backtest' },
    { path: '/settings', icon: 'settings', key: 'nav.settings' },
  ];

  function handleLogout() {
    logout();
    goto('/login');
  }

  let collapsed = $state(false);
</script>

<aside
  class="flex flex-col h-screen transition-all duration-300 glass-strong"
  style="width: {collapsed ? '64px' : '220px'}; border-right: 1px solid var(--border-glow);"
>
  <!-- Logo -->
  <div class="flex items-center h-14 px-4 gap-2 border-b" style="border-color: var(--border);">
    <button onclick={() => collapsed = !collapsed}
      class="w-8 h-8 flex items-center justify-center rounded-lg transition-all duration-200 hover:scale-110"
      style="color: var(--accent-blue); text-shadow: 0 0 8px var(--neon-blue);">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M3 12h18M3 6h18M3 18h18"/>
      </svg>
    </button>
    {#if !collapsed}
      <span class="font-bold text-lg whitespace-nowrap shimmer-text">OsEngine</span>
    {/if}
  </div>

  <!-- Nav -->
  <nav class="flex-1 py-3 overflow-y-auto space-y-1">
    {#each navItems as item}
      {@const active = $page.url.pathname.startsWith(item.path)}
      <a href={item.path}
        class="flex items-center gap-3 mx-2 px-3 py-2.5 rounded-lg transition-all duration-300 text-sm relative overflow-hidden"
        style={active
          ? 'background: rgba(59,130,246,0.12); color: var(--accent-blue); box-shadow: 0 0 12px rgba(59,130,246,0.15); border: 1px solid rgba(59,130,246,0.2);'
          : 'background: transparent; color: var(--text-secondary); border: 1px solid transparent;'}
      >
        {#if active}
          <div class="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 rounded-r"
            style="background: var(--accent-blue); box-shadow: 0 0 8px var(--neon-blue);"></div>
        {/if}
        <span class="w-5 h-5 flex-shrink-0" style={active ? 'filter: drop-shadow(0 0 4px var(--neon-blue));' : ''}>
          {#if item.icon === 'grid'}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
          {:else if item.icon === 'chart'}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18"/><path d="M7 16l4-8 4 4 5-6"/></svg>
          {:else if item.icon === 'wallet'}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="6" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>
          {:else if item.icon === 'bot'}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/><circle cx="8" cy="16" r="1"/><circle cx="16" cy="16" r="1"/></svg>
          {:else if item.icon === 'server'}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><circle cx="6" cy="6" r="1"/><circle cx="6" cy="18" r="1"/></svg>
          {:else if item.icon === 'nodes'}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="6" cy="6" r="3"/><circle cx="18" cy="12" r="3"/><circle cx="6" cy="18" r="3"/><path d="M9 6h6l3 6M9 18h6l3-6"/></svg>
          {:else if item.icon === 'ai'}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a4 4 0 014 4v1h2a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V9a2 2 0 012-2h2V6a4 4 0 014-4z"/><circle cx="9" cy="14" r="1.5" fill="currentColor"/><circle cx="15" cy="14" r="1.5" fill="currentColor"/></svg>
          {:else if item.icon === 'backtest'}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/><path d="M4 4l2 2M20 4l-2 2"/></svg>
          {:else if item.icon === 'settings'}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
          {/if}
        </span>
        {#if !collapsed}
          <span class="whitespace-nowrap">{$t(item.key)}</span>
        {/if}
      </a>
    {/each}
  </nav>

  <!-- Logout -->
  <div class="border-t p-2" style="border-color: var(--border);">
    <button onclick={handleLogout}
      class="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-all duration-300"
      style="color: var(--accent-red);"
    >
      <svg class="w-5 h-5 flex-shrink-0" style="filter: drop-shadow(0 0 4px var(--neon-red));" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
      </svg>
      {#if !collapsed}
        <span class="whitespace-nowrap">{$t('nav.logout')}</span>
      {/if}
    </button>
  </div>
</aside>
