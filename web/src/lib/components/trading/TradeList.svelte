<script lang="ts">
  import { t } from '$lib/i18n/index.js';
  import type { Trade } from '$lib/stores/market.js';

  interface Props {
    trades: Trade[];
  }

  let { trades }: Props = $props();
</script>

<div class="flex flex-col h-full text-xs" style="background: var(--bg-secondary);">
  <div class="px-3 py-2 border-b" style="border-color: var(--border);">
    <span class="font-semibold text-sm">{$t('trading.recentTrades')}</span>
  </div>

  <div class="flex items-center px-3 py-1.5" style="color: var(--text-secondary);">
    <span class="flex-1">{$t('trading.price')}</span>
    <span class="flex-1 text-center">{$t('trading.volume')}</span>
    <span class="flex-1 text-right">{$t('trading.time')}</span>
  </div>

  <div class="flex-1 overflow-y-auto">
    {#each trades.slice(0, 50) as trade}
      <div class="flex items-center px-3 py-0.5">
        <span class="flex-1" style="color: {trade.side === 'Buy' ? 'var(--accent-green)' : 'var(--accent-red)'};">
          {trade.price.toFixed(2)}
        </span>
        <span class="flex-1 text-center" style="color: var(--text-secondary);">
          {trade.volume.toFixed(4)}
        </span>
        <span class="flex-1 text-right" style="color: var(--text-secondary);">
          {new Date(trade.time).toLocaleTimeString()}
        </span>
      </div>
    {/each}

    {#if trades.length === 0}
      <div class="p-4 text-center" style="color: var(--text-secondary);">
        {$t('trading.noTrades')}
      </div>
    {/if}
  </div>
</div>
