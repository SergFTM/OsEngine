<script lang="ts">
  import { onMount } from 'svelte';
  import { t } from '$lib/i18n/index.js';
  import { locale } from '$lib/i18n/index.js';
  import { servers, loadServers } from '$lib/stores/servers.js';
  import { bots, loadBots } from '$lib/stores/bots.js';
  import GlassCard from '$lib/components/ui/GlassCard.svelte';
  import AnimatedCounter from '$lib/components/ui/AnimatedCounter.svelte';
  import NeonButton from '$lib/components/ui/NeonButton.svelte';
  import GlowBadge from '$lib/components/ui/GlowBadge.svelte';
  import StatusDot from '$lib/components/ui/StatusDot.svelte';

  onMount(() => {
    loadServers();
    loadBots();
  });

  const connectedCount = $derived($servers.filter(s => s.state === 'Connect').length);
  const activeBots = $derived($bots.filter(b => b.isActive).length);
</script>

<div class="space-y-6 fade-in">
  <!-- Header -->
  <div class="flex items-center justify-between">
    <div>
      <h1 class="text-2xl font-bold shimmer-text">{$t('dashboard.title')}</h1>
      <p class="text-xs mt-1" style="color: var(--text-secondary);">
        {$locale === 'ru' ? 'Обзор системы в реальном времени' : 'Real-time system overview'}
      </p>
    </div>
    <a href="/strategies">
      <NeonButton variant="gradient" size="sm">
        {$locale === 'ru' ? 'Создать стратегию' : 'Build Strategy'}
      </NeonButton>
    </a>
  </div>

  <!-- Stats grid -->
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
    <!-- Servers -->
    <GlassCard variant="neon-blue" hover>
      <div class="p-1">
        <div class="flex items-center justify-between mb-3">
          <span class="text-xs font-medium" style="color: var(--text-secondary);">{$t('dashboard.servers')}</span>
          <div class="w-9 h-9 rounded-lg flex items-center justify-center" style="background: var(--gradient-blue); box-shadow: 0 0 15px rgba(59,130,246,0.3);">
            <svg class="w-4.5 h-4.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><circle cx="6" cy="6" r="1"/><circle cx="6" cy="18" r="1"/>
            </svg>
          </div>
        </div>
        <div class="flex items-baseline gap-1">
          <span class="text-3xl font-bold neon-text-blue"><AnimatedCounter target={connectedCount} /></span>
          <span class="text-sm" style="color: var(--text-secondary);">/ {$servers.length}</span>
        </div>
        <div class="text-xs mt-1" style="color: var(--accent-green);">{$t('dashboard.connected')}</div>
      </div>
    </GlassCard>

    <!-- Active Bots -->
    <GlassCard variant="neon-green" hover>
      <div class="p-1">
        <div class="flex items-center justify-between mb-3">
          <span class="text-xs font-medium" style="color: var(--text-secondary);">{$t('dashboard.activeBots')}</span>
          <div class="w-9 h-9 rounded-lg flex items-center justify-center" style="background: var(--gradient-green); box-shadow: 0 0 15px rgba(0,229,160,0.3);">
            <svg class="w-4.5 h-4.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/>
            </svg>
          </div>
        </div>
        <div class="flex items-baseline gap-1">
          <span class="text-3xl font-bold neon-text-green"><AnimatedCounter target={activeBots} /></span>
          <span class="text-sm" style="color: var(--text-secondary);">/ {$bots.length}</span>
        </div>
        <div class="text-xs mt-1" style="color: var(--accent-green);">{$t('dashboard.running')}</div>
      </div>
    </GlassCard>

    <!-- Orders today -->
    <GlassCard variant="neon-purple" hover>
      <div class="p-1">
        <div class="flex items-center justify-between mb-3">
          <span class="text-xs font-medium" style="color: var(--text-secondary);">{$t('dashboard.ordersToday')}</span>
          <div class="w-9 h-9 rounded-lg flex items-center justify-center" style="background: var(--gradient-purple); box-shadow: 0 0 15px rgba(168,85,247,0.3);">
            <svg class="w-4.5 h-4.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 3v18h18"/><path d="M7 16l4-8 4 4 5-6"/>
            </svg>
          </div>
        </div>
        <div class="text-3xl font-bold" style="color: var(--text-muted);">—</div>
        <div class="text-xs mt-1" style="color: var(--text-secondary);">{$t('dashboard.noData')}</div>
      </div>
    </GlassCard>

    <!-- P&L -->
    <GlassCard variant="neon-cyan" hover>
      <div class="p-1">
        <div class="flex items-center justify-between mb-3">
          <span class="text-xs font-medium" style="color: var(--text-secondary);">{$t('dashboard.pnl')}</span>
          <div class="w-9 h-9 rounded-lg flex items-center justify-center" style="background: linear-gradient(135deg, #06b6d4, #0891b2); box-shadow: 0 0 15px rgba(6,182,212,0.3);">
            <svg class="w-4.5 h-4.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="6" width="20" height="14" rx="2"/><path d="M2 10h20"/>
            </svg>
          </div>
        </div>
        <div class="text-3xl font-bold" style="color: var(--text-muted);">—</div>
        <div class="text-xs mt-1" style="color: var(--text-secondary);">{$t('dashboard.noData')}</div>
      </div>
    </GlassCard>
  </div>

  <!-- Servers status -->
  <GlassCard>
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-sm font-semibold">{$t('dashboard.serverStatus')}</h2>
      <a href="/servers">
        <GlowBadge color="blue">{$locale === 'ru' ? 'Управление' : 'Manage'}</GlowBadge>
      </a>
    </div>
    {#if $servers.length === 0}
      <div class="text-center py-6">
        <div class="w-12 h-12 mx-auto mb-3 rounded-full flex items-center justify-center" style="background: var(--bg-tertiary);">
          <svg class="w-6 h-6" style="color: var(--text-muted);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/>
          </svg>
        </div>
        <p class="text-sm" style="color: var(--text-secondary);">{$t('dashboard.noServers')}</p>
        <a href="/servers" class="inline-block mt-3">
          <NeonButton variant="primary" size="sm">
            {$locale === 'ru' ? 'Подключить биржу' : 'Connect Exchange'}
          </NeonButton>
        </a>
      </div>
    {:else}
      <div class="space-y-2">
        {#each $servers as server}
          <div class="flex items-center justify-between py-2.5 px-4 rounded-lg transition-all duration-300 glow-hover" style="background: var(--bg-tertiary);">
            <div class="flex items-center gap-3">
              <StatusDot status={server.state === 'Connect' ? 'connected' : 'disconnected'} />
              <span class="text-sm font-medium">{server.displayName || server.serverType}</span>
            </div>
            <GlowBadge color={server.state === 'Connect' ? 'green' : 'red'}>
              {server.state === 'Connect'
                ? ($locale === 'ru' ? 'Подключено' : 'Connected')
                : ($locale === 'ru' ? 'Отключено' : 'Disconnected')}
            </GlowBadge>
          </div>
        {/each}
      </div>
    {/if}
  </GlassCard>

  <!-- Quick actions -->
  <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
    <a href="/servers" class="group">
      <GlassCard hover>
        <div class="flex items-center gap-4">
          <div class="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style="background: rgba(59,130,246,0.1); color: var(--accent-blue);">
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 5v14M5 12h14"/>
            </svg>
          </div>
          <div>
            <h3 class="text-sm font-semibold">{$t('dashboard.addServer')}</h3>
            <p class="text-xs mt-0.5" style="color: var(--text-secondary);">{$t('dashboard.addServerDesc')}</p>
          </div>
        </div>
      </GlassCard>
    </a>
    <a href="/trading" class="group">
      <GlassCard hover>
        <div class="flex items-center gap-4">
          <div class="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style="background: rgba(0,229,160,0.1); color: var(--accent-green);">
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 3v18h18"/><path d="M7 16l4-8 4 4 5-6"/>
            </svg>
          </div>
          <div>
            <h3 class="text-sm font-semibold">{$t('dashboard.openTrading')}</h3>
            <p class="text-xs mt-0.5" style="color: var(--text-secondary);">{$t('dashboard.openTradingDesc')}</p>
          </div>
        </div>
      </GlassCard>
    </a>
    <a href="/bots" class="group">
      <GlassCard hover>
        <div class="flex items-center gap-4">
          <div class="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style="background: rgba(168,85,247,0.1); color: var(--accent-purple);">
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/>
            </svg>
          </div>
          <div>
            <h3 class="text-sm font-semibold">{$t('dashboard.manageBots')}</h3>
            <p class="text-xs mt-0.5" style="color: var(--text-secondary);">{$t('dashboard.manageBotsDesc')}</p>
          </div>
        </div>
      </GlassCard>
    </a>
  </div>
</div>
