<script lang="ts">
  import { t } from '$lib/i18n/index.js';
  import { placeOrder } from '$lib/stores/orders.js';

  interface Props {
    serverId: number;
    securityName: string;
    portfolioNumber: string;
    currentPrice?: number;
  }

  let { serverId, securityName, portfolioNumber, currentPrice = 0 }: Props = $props();

  let side = $state<'Buy' | 'Sell'>('Buy');
  let orderType = $state<'Limit' | 'Market'>('Limit');
  let price = $state(0);
  let volume = $state(1);
  let loading = $state(false);
  let error = $state('');

  $effect(() => {
    if (currentPrice && price === 0) {
      price = currentPrice;
    }
  });

  export function setPrice(p: number) {
    price = p;
  }

  async function handleSubmit() {
    if (!securityName || !serverId) return;
    error = '';
    loading = true;
    try {
      await placeOrder({
        serverId,
        securityName,
        portfolioNumber,
        side,
        price: orderType === 'Market' ? 0 : price,
        volume,
        orderType,
      });
    } catch (e: any) {
      error = e.message || 'Failed to place order';
    } finally {
      loading = false;
    }
  }
</script>

<div class="p-4" style="background: var(--bg-secondary);">
  <h3 class="text-sm font-semibold mb-3">{$t('trading.newOrder')}</h3>

  <!-- Side toggle -->
  <div class="flex gap-1 mb-3 p-0.5 rounded-lg" style="background: var(--bg-tertiary);">
    <button onclick={() => side = 'Buy'}
      class="flex-1 py-2 rounded-md text-sm font-medium transition-colors"
      style="background: {side === 'Buy' ? 'var(--accent-green)' : 'transparent'}; color: {side === 'Buy' ? 'white' : 'var(--text-secondary)'};">
      {$t('trading.buy')}
    </button>
    <button onclick={() => side = 'Sell'}
      class="flex-1 py-2 rounded-md text-sm font-medium transition-colors"
      style="background: {side === 'Sell' ? 'var(--accent-red)' : 'transparent'}; color: {side === 'Sell' ? 'white' : 'var(--text-secondary)'};">
      {$t('trading.sell')}
    </button>
  </div>

  <!-- Order type -->
  <div class="flex gap-1 mb-3 p-0.5 rounded-lg" style="background: var(--bg-tertiary);">
    <button onclick={() => orderType = 'Limit'}
      class="flex-1 py-1.5 rounded-md text-xs font-medium transition-colors"
      style="background: {orderType === 'Limit' ? 'var(--accent-blue)' : 'transparent'}; color: {orderType === 'Limit' ? 'white' : 'var(--text-secondary)'};">
      Limit
    </button>
    <button onclick={() => orderType = 'Market'}
      class="flex-1 py-1.5 rounded-md text-xs font-medium transition-colors"
      style="background: {orderType === 'Market' ? 'var(--accent-blue)' : 'transparent'}; color: {orderType === 'Market' ? 'white' : 'var(--text-secondary)'};">
      Market
    </button>
  </div>

  <!-- Price -->
  {#if orderType === 'Limit'}
    <div class="mb-3">
      <label class="text-xs mb-1 block" style="color: var(--text-secondary);">{$t('trading.price')}</label>
      <input type="number" bind:value={price} step="0.01" min="0"
        class="w-full px-3 py-2 rounded-lg text-sm outline-none"
        style="background: var(--bg-tertiary); border: 1px solid var(--border); color: var(--text-primary);" />
    </div>
  {/if}

  <!-- Volume -->
  <div class="mb-4">
    <label class="text-xs mb-1 block" style="color: var(--text-secondary);">{$t('trading.volume')}</label>
    <input type="number" bind:value={volume} step="0.001" min="0.001"
      class="w-full px-3 py-2 rounded-lg text-sm outline-none"
      style="background: var(--bg-tertiary); border: 1px solid var(--border); color: var(--text-primary);" />
  </div>

  {#if error}
    <div class="text-xs mb-3 px-2 py-1.5 rounded" style="background: rgba(255,77,106,0.1); color: var(--accent-red);">
      {error}
    </div>
  {/if}

  <!-- Submit -->
  <button onclick={handleSubmit} disabled={loading}
    class="w-full py-2.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
    style="background: {side === 'Buy' ? 'var(--accent-green)' : 'var(--accent-red)'}; color: white;">
    {loading ? '...' : `${side === 'Buy' ? $t('trading.buy') : $t('trading.sell')} ${securityName || ''}`}
  </button>
</div>
