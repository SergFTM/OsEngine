<script lang="ts">
  import { onMount } from 'svelte';
  import { t } from '$lib/i18n/index.js';
  import ServerCard from '$lib/components/servers/ServerCard.svelte';
  import ConnectionFlow from '$lib/components/servers/ConnectionFlow.svelte';
  import NeonButton from '$lib/components/ui/NeonButton.svelte';
  import ExchangeIcon from '$lib/components/ui/ExchangeIcon.svelte';
  import {
    servers,
    serversLoading,
    loadServers,
    loadServerTypes,
    serverTypes,
    deleteServer,
    connectServer,
    disconnectServer,
    type ServerInstance
  } from '$lib/stores/servers.js';

  let showConnectionFlow = $state(false);
  let actionLoadingId = $state<string | null>(null);

  onMount(() => {
    loadServerTypes();
    loadServers();
  });

  const connectedCount = $derived($servers.filter(s => s.state === 'Connect').length);
  const totalCount = $derived($servers.length);

  async function handleConnect(id: string) {
    actionLoadingId = id;
    try {
      await connectServer(id);
    } catch (e: any) {
      alert(e.message);
    } finally {
      actionLoadingId = null;
    }
  }

  async function handleDisconnect(id: string) {
    actionLoadingId = id;
    try {
      await disconnectServer(id);
    } catch (e: any) {
      alert(e.message);
    } finally {
      actionLoadingId = null;
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this exchange connection?')) return;
    actionLoadingId = id;
    try {
      await deleteServer(id);
    } catch (e: any) {
      alert(e.message);
    } finally {
      actionLoadingId = null;
    }
  }

  function handleCloseFlow() {
    showConnectionFlow = false;
  }
</script>

<div class="space-y-8 fade-in">
  <!-- Page Header -->
  <div class="flex items-center justify-between">
    <div>
      <h1 class="text-2xl font-bold shimmer-text">{$t('servers.title')}</h1>
      {#if totalCount > 0}
        <p class="text-sm mt-1" style="color: var(--text-secondary);">
          {connectedCount} of {totalCount} exchange{totalCount !== 1 ? 's' : ''} connected
        </p>
      {/if}
    </div>

    <NeonButton variant="primary" onclick={() => showConnectionFlow = true}>
      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <line x1="12" y1="5" x2="12" y2="19"/>
        <line x1="5" y1="12" x2="19" y2="12"/>
      </svg>
      {$t('servers.connectExchange')}
    </NeonButton>
  </div>

  <!-- Loading State -->
  {#if $serversLoading}
    <div class="grid gap-4">
      {#each Array(3) as _, i}
        <div
          class="glass p-5 animate-pulse"
          style="opacity: {1 - i * 0.25};"
        >
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-xl" style="background: var(--bg-tertiary);"></div>
            <div class="flex-1 space-y-2">
              <div class="h-4 w-32 rounded" style="background: var(--bg-tertiary);"></div>
              <div class="h-3 w-24 rounded" style="background: var(--bg-tertiary);"></div>
            </div>
          </div>
        </div>
      {/each}
    </div>

  <!-- Empty State -->
  {:else if $servers.length === 0}
    <div
      class="glass-strong flex flex-col items-center justify-center py-16 px-8 text-center"
      style="border-radius: var(--radius-xl);"
    >
      <!-- Decorative icon cluster -->
      <div class="relative mb-6">
        <div
          class="w-20 h-20 rounded-2xl flex items-center justify-center"
          style="background: rgba(59, 130, 246, 0.1); border: 1px solid rgba(59, 130, 246, 0.2); box-shadow: 0 0 32px var(--neon-blue);"
        >
          <svg class="w-10 h-10" style="color: var(--accent-blue);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"/>
          </svg>
        </div>
        <!-- Floating mini icons -->
        <div class="absolute -top-2 -right-3 float" style="animation-delay: 0.5s;">
          <ExchangeIcon type="Binance" size="sm" />
        </div>
        <div class="absolute -bottom-2 -left-3 float" style="animation-delay: 1s;">
          <ExchangeIcon type="OKX" size="sm" />
        </div>
      </div>

      <h2 class="text-lg font-bold mb-2" style="color: var(--text-primary);">
        No Exchanges Connected
      </h2>
      <p class="text-sm max-w-md mb-6" style="color: var(--text-muted);">
        {$t('servers.noServers')}
      </p>

      <NeonButton variant="gradient" size="lg" onclick={() => showConnectionFlow = true}>
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="12" y1="5" x2="12" y2="19"/>
          <line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        {$t('servers.connectExchange')}
      </NeonButton>

      <!-- Exchange logos row -->
      <div class="flex items-center gap-3 mt-8 opacity-40">
        {#each ['Binance', 'OKX', 'Bybit', 'Kraken', 'KuCoin'] as exchange}
          <ExchangeIcon type={exchange} size="sm" />
        {/each}
        <span class="text-xs" style="color: var(--text-muted);">+more</span>
      </div>
    </div>

  <!-- Server Cards Grid -->
  {:else}
    <div class="grid gap-4">
      {#each $servers as server (server.id)}
        <ServerCard
          {server}
          onconnect={handleConnect}
          ondisconnect={handleDisconnect}
          ondelete={handleDelete}
          loading={actionLoadingId === server.id}
        />
      {/each}
    </div>
  {/if}
</div>

<!-- Connection Flow Modal -->
{#if showConnectionFlow}
  <ConnectionFlow onclose={handleCloseFlow} />
{/if}
