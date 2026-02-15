<script lang="ts">
  import ExchangeIcon from '$lib/components/ui/ExchangeIcon.svelte';
  import StatusDot from '$lib/components/ui/StatusDot.svelte';
  import NeonButton from '$lib/components/ui/NeonButton.svelte';
  import GlowBadge from '$lib/components/ui/GlowBadge.svelte';
  import type { ServerInstance } from '$lib/stores/servers.js';

  interface Props {
    server: ServerInstance;
    onconnect: (id: string) => void;
    ondisconnect: (id: string) => void;
    ondelete: (id: string) => void;
    loading?: boolean;
  }

  let { server, onconnect, ondisconnect, ondelete, loading = false }: Props = $props();

  const isConnected = $derived(server.state === 'Connect');
  const hasApiKey = $derived(Boolean(server.apiKey));

  const connectionStatus = $derived(function (): 'connected' | 'disconnected' | 'connecting' {
    if (server.state === 'Connect') return 'connected';
    if (loading) return 'connecting';
    return 'disconnected';
  }());

  const statusLabel = $derived(function (): string {
    if (server.state === 'Connect') return 'Connected';
    if (loading) return 'Connecting...';
    return 'Disconnected';
  }());

  const cardVariant = $derived(isConnected ? 'neon-green' : 'default');
</script>

<div
  class="glass glow-hover p-5 fade-in"
  style="
    {isConnected
      ? 'border-color: rgba(0, 229, 160, 0.2); box-shadow: 0 0 12px rgba(0, 229, 160, 0.1);'
      : ''}
  "
>
  <div class="flex items-center justify-between">
    <!-- Left: Icon + Info -->
    <div class="flex items-center gap-4">
      <div class="relative">
        <ExchangeIcon type={server.serverType} size="md" />
        {#if isConnected}
          <div class="absolute -bottom-0.5 -right-0.5">
            <div
              class="w-3.5 h-3.5 rounded-full flex items-center justify-center pulse-green"
              style="background: var(--accent-green); border: 2px solid var(--bg-secondary);"
            >
              <svg class="w-2 h-2" fill="white" viewBox="0 0 24 24">
                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
              </svg>
            </div>
          </div>
        {/if}
      </div>

      <div>
        <div class="font-semibold text-sm" style="color: var(--text-primary);">
          {server.displayName}
        </div>
        <div class="flex items-center gap-2.5 mt-1">
          <div class="flex items-center gap-1.5">
            <StatusDot status={connectionStatus} size="sm" />
            <span class="text-xs" style="color: var(--text-secondary);">{statusLabel}</span>
          </div>

          {#if hasApiKey}
            <GlowBadge color="blue">
              <svg class="w-3 h-3 inline-block mr-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0110 0v4"/>
              </svg>
              API Key
            </GlowBadge>
          {:else}
            <GlowBadge color="yellow">
              <svg class="w-3 h-3 inline-block mr-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 9v4M12 17h.01"/>
                <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
              </svg>
              No API Key
            </GlowBadge>
          {/if}
        </div>
      </div>
    </div>

    <!-- Right: Actions -->
    <div class="flex items-center gap-2">
      {#if isConnected}
        <NeonButton variant="danger" size="sm" onclick={() => ondisconnect(server.id)} disabled={loading}>
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18.36 6.64a9 9 0 11-12.73 0"/>
            <line x1="12" y1="2" x2="12" y2="12"/>
          </svg>
          Disconnect
        </NeonButton>
      {:else}
        <NeonButton variant="success" size="sm" onclick={() => onconnect(server.id)} disabled={loading} {loading}>
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
          Connect
        </NeonButton>
      {/if}

      <NeonButton variant="ghost" size="sm" onclick={() => ondelete(server.id)} disabled={loading}>
        <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M3 6h18M8 6V4h8v2M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6"/>
        </svg>
      </NeonButton>
    </div>
  </div>
</div>
