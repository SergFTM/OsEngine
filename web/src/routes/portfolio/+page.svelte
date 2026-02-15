<script lang="ts">
  import { onMount } from 'svelte';
  import { t } from '$lib/i18n/index.js';
  import { locale } from '$lib/i18n/index.js';
  import { servers, loadServers } from '$lib/stores/servers.js';
  import { portfolios, portfolioLoading, loadPortfolios } from '$lib/stores/portfolio.js';
  import GlassCard from '$lib/components/ui/GlassCard.svelte';
  import AnimatedCounter from '$lib/components/ui/AnimatedCounter.svelte';
  import GlowBadge from '$lib/components/ui/GlowBadge.svelte';

  let selectedServerId = $state('');

  onMount(() => {
    loadServers();
  });

  $effect(() => {
    if (selectedServerId) loadPortfolios(selectedServerId);
  });

  function getPnl(begin: number, current: number): number {
    if (begin === 0) return 0;
    return ((current - begin) / begin) * 100;
  }
</script>

<div class="space-y-6 fade-in">
  <div class="flex items-center justify-between">
    <div>
      <h1 class="text-2xl font-bold shimmer-text">{$t('portfolio.title')}</h1>
      <p class="text-xs mt-1" style="color: var(--text-secondary);">
        {$locale === 'ru' ? 'Управление активами и позициями' : 'Manage assets and positions'}
      </p>
    </div>
    <select bind:value={selectedServerId}
      class="px-4 py-2 rounded-lg text-sm outline-none cursor-pointer glass"
      style="border: 1px solid var(--border); color: var(--text-primary); min-width: 180px;">
      <option value="">{$t('trading.selectServer')}</option>
      {#each $servers as server}
        <option value={server.id}>{server.displayName}</option>
      {/each}
    </select>
  </div>

  {#if $portfolioLoading}
    <div class="flex items-center justify-center py-16">
      <div class="flex items-center gap-3">
        <div class="w-5 h-5 rounded-full border-2 border-t-transparent animate-spin" style="border-color: var(--accent-blue); border-top-color: transparent;"></div>
        <span class="text-sm" style="color: var(--text-secondary);">{$t('common.loading')}</span>
      </div>
    </div>
  {:else if $portfolios.length === 0}
    <GlassCard>
      <div class="text-center py-12">
        <div class="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center float" style="background: rgba(59,130,246,0.1);">
          <svg class="w-8 h-8" style="color: var(--accent-blue);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="2" y="6" width="20" height="14" rx="2"/><path d="M2 10h20"/>
          </svg>
        </div>
        <p class="text-sm" style="color: var(--text-secondary);">
          {selectedServerId ? $t('portfolio.noPortfolios') : $t('portfolio.selectServer')}
        </p>
      </div>
    </GlassCard>
  {:else}
    {#each $portfolios as pf}
      {@const pnl = getPnl(pf.valueBegin, pf.valueCurrent)}
      <GlassCard variant="neon-blue">
        <div class="flex items-center justify-between mb-5">
          <div class="flex items-center gap-3">
            <div class="w-8 h-8 rounded-lg flex items-center justify-center" style="background: var(--gradient-blue);">
              <svg class="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="2" y="6" width="20" height="14" rx="2"/><path d="M2 10h20"/>
              </svg>
            </div>
            <h2 class="text-sm font-semibold">{pf.number}</h2>
          </div>
          <GlowBadge color={pnl >= 0 ? 'green' : 'red'} pulse={pnl !== 0}>
            {pnl >= 0 ? '+' : ''}{pnl.toFixed(2)}%
          </GlowBadge>
        </div>

        <!-- Balance cards -->
        <div class="grid grid-cols-3 gap-3 mb-5">
          <div class="p-4 rounded-xl" style="background: var(--bg-tertiary); border: 1px solid var(--border);">
            <div class="text-xs mb-1" style="color: var(--text-muted);">{$t('portfolio.begin')}</div>
            <div class="text-lg font-bold">
              <AnimatedCounter target={pf.valueBegin} decimals={2} />
            </div>
          </div>
          <div class="p-4 rounded-xl" style="background: var(--bg-tertiary); border: 1px solid {pf.valueCurrent >= pf.valueBegin ? 'rgba(0,229,160,0.2)' : 'rgba(255,77,106,0.2)'};">
            <div class="text-xs mb-1" style="color: var(--text-muted);">{$t('portfolio.current')}</div>
            <div class="text-lg font-bold" style="color: {pf.valueCurrent >= pf.valueBegin ? 'var(--accent-green)' : 'var(--accent-red)'};">
              <AnimatedCounter target={pf.valueCurrent} decimals={2} />
            </div>
          </div>
          <div class="p-4 rounded-xl" style="background: var(--bg-tertiary); border: 1px solid var(--border);">
            <div class="text-xs mb-1" style="color: var(--text-muted);">{$t('portfolio.blocked')}</div>
            <div class="text-lg font-bold" style="color: var(--accent-yellow);">
              <AnimatedCounter target={pf.valueBlocked} decimals={2} />
            </div>
          </div>
        </div>

        <!-- Positions table -->
        {#if pf.positions && pf.positions.length > 0}
          <div>
            <div class="flex items-center justify-between mb-3">
              <h3 class="text-xs font-medium" style="color: var(--text-secondary);">{$t('portfolio.positions')}</h3>
              <GlowBadge color="cyan">{pf.positions.length}</GlowBadge>
            </div>
            <div class="overflow-x-auto rounded-lg" style="border: 1px solid var(--border);">
              <table class="w-full text-sm">
                <thead>
                  <tr style="background: var(--bg-tertiary);">
                    <th class="text-left py-2.5 px-4 text-xs font-medium" style="color: var(--text-muted);">{$t('portfolio.security')}</th>
                    <th class="text-right py-2.5 px-4 text-xs font-medium" style="color: var(--text-muted);">{$t('portfolio.begin')}</th>
                    <th class="text-right py-2.5 px-4 text-xs font-medium" style="color: var(--text-muted);">{$t('portfolio.current')}</th>
                    <th class="text-right py-2.5 px-4 text-xs font-medium" style="color: var(--text-muted);">{$t('portfolio.blocked')}</th>
                  </tr>
                </thead>
                <tbody>
                  {#each pf.positions as pos}
                    <tr class="border-t transition-colors glow-hover" style="border-color: var(--border);">
                      <td class="py-2.5 px-4 font-medium">{pos.securityName}</td>
                      <td class="text-right py-2.5 px-4" style="color: var(--text-secondary);">{pos.valueBegin.toFixed(4)}</td>
                      <td class="text-right py-2.5 px-4" style="color: {pos.valueCurrent > pos.valueBegin ? 'var(--accent-green)' : pos.valueCurrent < pos.valueBegin ? 'var(--accent-red)' : 'var(--text-primary)'};">
                        {pos.valueCurrent.toFixed(4)}
                      </td>
                      <td class="text-right py-2.5 px-4" style="color: var(--accent-yellow);">{pos.valueBlocked.toFixed(4)}</td>
                    </tr>
                  {/each}
                </tbody>
              </table>
            </div>
          </div>
        {/if}
      </GlassCard>
    {/each}
  {/if}
</div>
