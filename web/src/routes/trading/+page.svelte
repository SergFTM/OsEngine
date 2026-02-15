<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { t } from '$lib/i18n/index.js';
  import { locale } from '$lib/i18n/index.js';
  import { servers, loadServers } from '$lib/stores/servers.js';
  import { securities, candles, trades, depth, loadSecurities, loadCandles } from '$lib/stores/market.js';
  import { wsClient } from '$lib/api/ws.js';
  import Chart from '$lib/components/trading/Chart.svelte';
  import OrderBook from '$lib/components/trading/OrderBook.svelte';
  import OrderForm from '$lib/components/trading/OrderForm.svelte';
  import TradeList from '$lib/components/trading/TradeList.svelte';

  let selectedServerId = $state('');
  let selectedSecurity = $state('');
  let selectedTimeFrame = $state('1h');
  let unsubscribers: Array<() => void> = [];

  const connectedServers = $derived($servers.filter(s => s.state === 'Connect'));
  const timeFrames = ['1m', '5m', '15m', '30m', '1h', '4h', '1d'];

  onMount(() => {
    loadServers();
    wsClient.connect();
  });

  onDestroy(() => {
    unsubscribers.forEach(u => u());
    wsClient.disconnect();
  });

  function handlePriceClick(price: number) {
    // OrderForm will get updated through prop
  }

  async function onServerChange() {
    if (!selectedServerId) return;
    await loadSecurities(selectedServerId);
    selectedSecurity = '';
  }

  async function onSecurityChange() {
    if (!selectedServerId || !selectedSecurity) return;

    unsubscribers.forEach(u => u());
    unsubscribers = [];

    await loadCandles(selectedServerId, selectedSecurity, selectedTimeFrame);

    unsubscribers.push(
      wsClient.subscribe('candles', selectedServerId, selectedSecurity, selectedTimeFrame, (data: any) => {
        if (data.candle) {
          candles.update(c => {
            const last = c[c.length - 1];
            if (last && last.time === data.candle.time) {
              c[c.length - 1] = data.candle;
            } else {
              c.push(data.candle);
            }
            return [...c];
          });
        }
      }),
      wsClient.subscribe('trades', selectedServerId, selectedSecurity, '', (data: any) => {
        if (data.trade) {
          trades.update(t => [data.trade, ...t].slice(0, 100));
        }
      }),
      wsClient.subscribe('depth', selectedServerId, selectedSecurity, '', (data: any) => {
        if (data.bids || data.asks) {
          depth.set({ bids: data.bids || [], asks: data.asks || [] });
        }
      })
    );
  }

  $effect(() => {
    if (selectedServerId) onServerChange();
  });
</script>

<div class="flex flex-col h-full gap-1.5 -m-6">
  <!-- Glass Toolbar -->
  <div class="flex items-center gap-3 px-4 py-2.5 glass-strong" style="border-bottom: 1px solid var(--border);">
    <!-- Server selector -->
    <div class="flex items-center gap-2">
      <div class="w-2 h-2 rounded-full" style="background: {selectedServerId ? 'var(--accent-green)' : 'var(--text-muted)'}; box-shadow: {selectedServerId ? '0 0 8px var(--accent-green)' : 'none'};"></div>
      <select bind:value={selectedServerId}
        class="px-3 py-1.5 rounded-lg text-sm outline-none cursor-pointer"
        style="background: var(--bg-tertiary); border: 1px solid var(--border); color: var(--text-primary);">
        <option value="">{$t('trading.selectServer')}</option>
        {#each connectedServers as server}
          <option value={server.id}>{server.displayName}</option>
        {/each}
      </select>
    </div>

    <!-- Security selector -->
    <select bind:value={selectedSecurity} onchange={onSecurityChange}
      class="px-3 py-1.5 rounded-lg text-sm outline-none cursor-pointer"
      style="background: var(--bg-tertiary); border: 1px solid var(--border); color: var(--text-primary);"
      disabled={!selectedServerId}>
      <option value="">{$t('trading.selectSecurity')}</option>
      {#each $securities as sec}
        <option value={sec.name}>{sec.name}</option>
      {/each}
    </select>

    <!-- Timeframe selector with neon -->
    <div class="flex gap-0.5 p-0.5 rounded-lg" style="background: var(--bg-tertiary); border: 1px solid var(--border);">
      {#each timeFrames as tf}
        <button
          onclick={() => { selectedTimeFrame = tf; if (selectedSecurity) onSecurityChange(); }}
          class="px-2.5 py-1 rounded-md text-xs font-medium transition-all duration-300"
          style="background: {selectedTimeFrame === tf ? 'var(--accent-blue)' : 'transparent'};
                 color: {selectedTimeFrame === tf ? 'white' : 'var(--text-secondary)'};
                 box-shadow: {selectedTimeFrame === tf ? '0 0 10px rgba(59,130,246,0.4)' : 'none'};">
          {tf}
        </button>
      {/each}
    </div>

    <div class="flex-1"></div>

    <!-- Live indicator -->
    {#if selectedSecurity}
      <div class="flex items-center gap-2 px-3 py-1 rounded-full" style="background: rgba(0,229,160,0.08); border: 1px solid rgba(0,229,160,0.2);">
        <div class="w-1.5 h-1.5 rounded-full pulse-green" style="background: var(--accent-green);"></div>
        <span class="text-xs font-medium" style="color: var(--accent-green);">LIVE</span>
      </div>
    {/if}
  </div>

  <!-- Main trading grid -->
  <div class="flex-1 grid grid-cols-[1fr_280px] grid-rows-[1fr_280px] gap-1.5 min-h-0 px-1.5 pb-1.5">
    <!-- Chart -->
    <div class="rounded-xl overflow-hidden glass" style="border: 1px solid var(--border);">
      <Chart candles={$candles} />
    </div>

    <!-- OrderBook + OrderForm -->
    <div class="rounded-xl overflow-hidden row-span-2 glass" style="border: 1px solid var(--border);">
      <div class="h-full flex flex-col">
        <div class="flex-1 min-h-0">
          <OrderBook depth={$depth} onPriceClick={handlePriceClick} />
        </div>
        <div class="border-t" style="border-color: var(--border);">
          <OrderForm
            serverId={selectedServerId}
            securityName={selectedSecurity}
            portfolioNumber=""
          />
        </div>
      </div>
    </div>

    <!-- Trades -->
    <div class="rounded-xl overflow-hidden glass" style="border: 1px solid var(--border);">
      <TradeList trades={$trades} />
    </div>
  </div>
</div>
