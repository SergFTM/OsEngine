<script lang="ts">
  import { t } from '$lib/i18n/index.js';
  import type { MarketDepth } from '$lib/stores/market.js';

  interface Props {
    depth: MarketDepth;
    onPriceClick?: (price: number) => void;
  }

  let { depth, onPriceClick }: Props = $props();

  const maxAskVol = $derived(Math.max(...(depth.asks.length ? depth.asks.map(a => a.volume) : [1])));
  const maxBidVol = $derived(Math.max(...(depth.bids.length ? depth.bids.map(b => b.volume) : [1])));

  const displayAsks = $derived(depth.asks.slice(0, 15).reverse());
  const displayBids = $derived(depth.bids.slice(0, 15));

  const spread = $derived(
    depth.asks.length && depth.bids.length
      ? (depth.asks[0].price - depth.bids[0].price).toFixed(2)
      : '—'
  );
</script>

<div class="flex flex-col h-full text-xs" style="background: var(--bg-secondary);">
  <!-- Header -->
  <div class="flex items-center justify-between px-3 py-2 border-b" style="border-color: var(--border);">
    <span class="font-semibold text-sm">{$t('trading.orderBook')}</span>
  </div>

  <!-- Column headers -->
  <div class="flex items-center px-3 py-1.5" style="color: var(--text-secondary);">
    <span class="flex-1">{$t('trading.price')}</span>
    <span class="flex-1 text-right">{$t('trading.volume')}</span>
  </div>

  <!-- Asks (sells) -->
  <div class="flex-1 overflow-y-auto flex flex-col justify-end">
    {#each displayAsks as ask}
      <button
        class="flex items-center px-3 py-0.5 relative cursor-pointer hover:opacity-80 w-full text-left"
        onclick={() => onPriceClick?.(ask.price)}
      >
        <div class="absolute inset-0 right-0" style="background: rgba(255,77,106,0.08); width: {(ask.volume / maxAskVol * 100)}%;"></div>
        <span class="flex-1 relative z-10" style="color: var(--accent-red);">{ask.price.toFixed(2)}</span>
        <span class="flex-1 text-right relative z-10" style="color: var(--text-secondary);">{ask.volume.toFixed(4)}</span>
      </button>
    {/each}
  </div>

  <!-- Spread -->
  <div class="px-3 py-1.5 text-center border-y" style="border-color: var(--border); color: var(--text-secondary);">
    {$t('trading.spread')}: {spread}
  </div>

  <!-- Bids (buys) -->
  <div class="flex-1 overflow-y-auto">
    {#each displayBids as bid}
      <button
        class="flex items-center px-3 py-0.5 relative cursor-pointer hover:opacity-80 w-full text-left"
        onclick={() => onPriceClick?.(bid.price)}
      >
        <div class="absolute inset-0 right-0" style="background: rgba(0,200,150,0.08); width: {(bid.volume / maxBidVol * 100)}%;"></div>
        <span class="flex-1 relative z-10" style="color: var(--accent-green);">{bid.price.toFixed(2)}</span>
        <span class="flex-1 text-right relative z-10" style="color: var(--text-secondary);">{bid.volume.toFixed(4)}</span>
      </button>
    {/each}
  </div>
</div>
