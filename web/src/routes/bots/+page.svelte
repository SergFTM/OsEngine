<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { t } from '$lib/i18n/index.js';
  import { locale } from '$lib/i18n/index.js';
  import {
    bots, strategies, botsLoading,
    loadBots, loadStrategies,
    createBot, startBot, stopBot, deleteBot
  } from '$lib/stores/bots.js';
  import GlassCard from '$lib/components/ui/GlassCard.svelte';
  import NeonButton from '$lib/components/ui/NeonButton.svelte';
  import GlowBadge from '$lib/components/ui/GlowBadge.svelte';
  import StatusDot from '$lib/components/ui/StatusDot.svelte';

  let showCreateModal = $state(false);
  let selectedStrategy = $state('');
  let instanceName = $state('');
  let creating = $state(false);
  let actionLoading = $state<string | null>(null);

  onMount(() => {
    loadBots();
    loadStrategies();
  });

  async function handleCreate() {
    if (!selectedStrategy || !instanceName) return;
    creating = true;
    try {
      await createBot(selectedStrategy, instanceName);
      showCreateModal = false;
      selectedStrategy = '';
      instanceName = '';
    } catch (e: any) {
      alert(e.message);
    } finally {
      creating = false;
    }
  }

  async function handleStart(id: string) {
    actionLoading = id;
    try { await startBot(id); } catch (e: any) { alert(e.message); }
    finally { actionLoading = null; }
  }

  async function handleStop(id: string) {
    actionLoading = id;
    try { await stopBot(id); } catch (e: any) { alert(e.message); }
    finally { actionLoading = null; }
  }

  async function handleDelete(id: string) {
    if (!confirm($t('bots.confirmDelete'))) return;
    actionLoading = id;
    try { await deleteBot(id); } catch (e: any) { alert(e.message); }
    finally { actionLoading = null; }
  }
</script>

<div class="space-y-6 fade-in">
  <div class="flex items-center justify-between">
    <div>
      <h1 class="text-2xl font-bold shimmer-text">{$t('bots.title')}</h1>
      <p class="text-xs mt-1" style="color: var(--text-secondary);">
        {$locale === 'ru' ? 'Управление торговыми роботами' : 'Manage your trading robots'}
      </p>
    </div>
    <NeonButton variant="gradient" onclick={() => showCreateModal = true}>
      + {$t('bots.createBot')}
    </NeonButton>
  </div>

  {#if $botsLoading}
    <div class="flex items-center justify-center py-16">
      <div class="flex items-center gap-3">
        <div class="w-5 h-5 rounded-full border-2 border-t-transparent animate-spin" style="border-color: var(--accent-blue); border-top-color: transparent;"></div>
        <span class="text-sm" style="color: var(--text-secondary);">{$t('common.loading')}</span>
      </div>
    </div>
  {:else if $bots.length === 0}
    <GlassCard>
      <div class="text-center py-16">
        <div class="w-20 h-20 mx-auto mb-4 rounded-2xl flex items-center justify-center float" style="background: rgba(168,85,247,0.1); border: 1px solid rgba(168,85,247,0.2);">
          <svg class="w-10 h-10" style="color: var(--accent-purple);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/>
          </svg>
        </div>
        <h3 class="text-lg font-semibold mb-2">{$locale === 'ru' ? 'Нет ботов' : 'No Bots Yet'}</h3>
        <p class="text-sm mb-4" style="color: var(--text-secondary);">{$t('bots.noBots')}</p>
        <NeonButton variant="primary" onclick={() => showCreateModal = true}>
          + {$t('bots.createBot')}
        </NeonButton>
      </div>
    </GlassCard>
  {:else}
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {#each $bots as bot}
        <GlassCard variant={bot.isActive ? 'neon-green' : 'default'} hover>
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-2.5">
              <StatusDot status={bot.isActive ? 'connected' : 'disconnected'} />
              <a href="/bots/{bot.id}" class="font-semibold text-sm hover:underline" style="color: var(--text-primary);">
                {bot.instanceName}
              </a>
            </div>
            <GlowBadge color={bot.isActive ? 'green' : 'yellow'} pulse={bot.isActive}>
              {bot.isActive ? $t('bots.active') : $t('bots.inactive')}
            </GlowBadge>
          </div>

          <div class="flex items-center gap-2 mb-4">
            <svg class="w-3.5 h-3.5" style="color: var(--text-muted);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
            </svg>
            <span class="text-xs" style="color: var(--text-secondary);">{bot.strategyName}</span>
          </div>

          <div class="flex gap-2">
            {#if bot.isActive}
              <NeonButton variant="danger" size="sm" onclick={() => handleStop(bot.id)}
                loading={actionLoading === bot.id}>
                {$t('bots.stop')}
              </NeonButton>
            {:else}
              <NeonButton variant="success" size="sm" onclick={() => handleStart(bot.id)}
                loading={actionLoading === bot.id}>
                {$t('bots.start')}
              </NeonButton>
            {/if}
            <NeonButton variant="ghost" size="sm" onclick={() => goto(`/bots/${bot.id}`)}>
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M3 3v18h18"/><path d="M7 16l4-8 4 4 5-6"/>
              </svg>
            </NeonButton>
            <NeonButton variant="ghost" size="sm" onclick={() => handleDelete(bot.id)}>
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M3 6h18M8 6V4h8v2M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6"/>
              </svg>
            </NeonButton>
          </div>
        </GlassCard>
      {/each}
    </div>
  {/if}
</div>

<!-- Create Bot Modal -->
{#if showCreateModal}
  <div class="fixed inset-0 z-50 flex items-center justify-center fade-in" style="background: rgba(0,0,0,0.7); backdrop-filter: blur(8px);">
    <div class="w-full max-w-md glass-strong rounded-2xl p-6 scale-in" style="border: 1px solid var(--border);">
      <div class="flex items-center justify-between mb-5">
        <h2 class="text-lg font-semibold neon-text-blue">{$t('bots.createBot')}</h2>
        <button onclick={() => showCreateModal = false}
          class="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
          style="background: var(--bg-tertiary); color: var(--text-secondary);">
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
      </div>

      <div class="space-y-4">
        <!-- Strategy select -->
        <div>
          <label class="text-xs font-medium mb-1.5 block" style="color: var(--text-secondary);">{$t('bots.strategy')}</label>
          <select bind:value={selectedStrategy}
            class="w-full px-4 py-2.5 rounded-lg text-sm outline-none"
            style="background: var(--bg-primary); border: 1px solid var(--border); color: var(--text-primary);">
            <option value="">{$t('bots.selectStrategy')}</option>
            {#each $strategies as strat}
              <option value={strat.name}>{strat.name}</option>
            {/each}
          </select>
        </div>

        <!-- Instance name -->
        <div>
          <label class="text-xs font-medium mb-1.5 block" style="color: var(--text-secondary);">{$t('bots.instanceName')}</label>
          <input type="text" bind:value={instanceName}
            class="w-full px-4 py-2.5 rounded-lg text-sm outline-none"
            style="background: var(--bg-primary); border: 1px solid var(--border); color: var(--text-primary);"
            placeholder={$t('bots.instanceNamePlaceholder')} />
        </div>
      </div>

      <div class="flex justify-end gap-3 mt-6">
        <NeonButton variant="ghost" onclick={() => showCreateModal = false}>
          {$t('common.cancel')}
        </NeonButton>
        <NeonButton variant="primary" onclick={handleCreate}
          loading={creating}
          disabled={!selectedStrategy || !instanceName}>
          {$t('common.create')}
        </NeonButton>
      </div>
    </div>
  </div>
{/if}
