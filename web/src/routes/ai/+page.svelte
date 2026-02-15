<script lang="ts">
  import { onMount } from 'svelte';
  import { t } from '$lib/i18n/index.js';
  import { servers, loadServers } from '$lib/stores/servers.js';
  import { securities, loadSecurities } from '$lib/stores/market.js';
  import {
    analysis, chatMessages, analyzing, chatLoading,
    analyzeMarket, sendChatMessage, clearChat,
  } from '$lib/stores/ai.js';

  let selectedServerId = $state('');
  let selectedSecurity = $state('');
  let selectedTimeFrame = $state('1h');
  let chatInput = $state('');
  let activeTab = $state<'analysis' | 'chat'>('analysis');
  let chatContainer: HTMLDivElement | undefined = $state();

  const timeFrames = ['1m', '5m', '15m', '30m', '1h', '4h', '1d'];

  onMount(() => {
    loadServers();
  });

  async function onServerChange() {
    if (!selectedServerId) return;
    await loadSecurities(selectedServerId);
    selectedSecurity = '';
    analysis.set(null);
  }

  async function runAnalysis() {
    if (!selectedServerId || !selectedSecurity) return;
    await analyzeMarket(selectedServerId, selectedSecurity, selectedTimeFrame);
  }

  async function handleSendChat() {
    const msg = chatInput.trim();
    if (!msg) return;
    chatInput = '';
    await sendChatMessage(msg, selectedServerId || null);
    // Scroll to bottom
    setTimeout(() => {
      if (chatContainer) chatContainer.scrollTop = chatContainer.scrollHeight;
    }, 50);
  }

  function handleChatKeydown(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendChat();
    }
  }

  function renderMarkdown(text: string): string {
    return text
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/\n- /g, '\n&bull; ')
      .replace(/\n/g, '<br>');
  }

  function signalColor(type: string): string {
    if (type === 'BUY') return 'var(--accent-green)';
    if (type === 'SELL') return 'var(--accent-red)';
    return 'var(--text-secondary)';
  }

  function confidenceBar(confidence: number): string {
    return `${Math.round(confidence * 100)}%`;
  }

  $effect(() => {
    if (selectedServerId) onServerChange();
  });
</script>

<div class="flex flex-col h-full gap-4 p-6">
  <!-- Header -->
  <div class="flex items-center justify-between">
    <h1 class="text-xl font-bold">{$t('ai.title')}</h1>

    <!-- Tab switcher -->
    <div class="flex gap-1 p-1 rounded-lg" style="background: var(--bg-tertiary);">
      <button
        onclick={() => activeTab = 'analysis'}
        class="px-4 py-1.5 rounded-md text-sm font-medium transition-colors"
        style="background: {activeTab === 'analysis' ? 'var(--accent-blue)' : 'transparent'}; color: {activeTab === 'analysis' ? 'white' : 'var(--text-secondary)'};">
        {$t('ai.analysis')}
      </button>
      <button
        onclick={() => activeTab = 'chat'}
        class="px-4 py-1.5 rounded-md text-sm font-medium transition-colors"
        style="background: {activeTab === 'chat' ? 'var(--accent-blue)' : 'transparent'}; color: {activeTab === 'chat' ? 'white' : 'var(--text-secondary)'};">
        {$t('ai.chat')}
      </button>
    </div>
  </div>

  <!-- Controls bar -->
  <div class="flex items-center gap-3 p-3 rounded-lg" style="background: var(--bg-secondary); border: 1px solid var(--border);">
    <select bind:value={selectedServerId}
      class="px-3 py-1.5 rounded-lg text-sm outline-none cursor-pointer"
      style="background: var(--bg-tertiary); border: 1px solid var(--border); color: var(--text-primary);">
      <option value="">{$t('ai.selectServer')}</option>
      {#each $servers as server}
        <option value={server.id}>{server.displayName}</option>
      {/each}
    </select>

    {#if activeTab === 'analysis'}
      <select bind:value={selectedSecurity}
        class="px-3 py-1.5 rounded-lg text-sm outline-none cursor-pointer"
        style="background: var(--bg-tertiary); border: 1px solid var(--border); color: var(--text-primary);"
        disabled={!selectedServerId}>
        <option value="">{$t('ai.selectSecurity')}</option>
        {#each $securities as sec}
          <option value={sec.name}>{sec.name}</option>
        {/each}
      </select>

      <div class="flex gap-0.5 p-0.5 rounded-lg" style="background: var(--bg-tertiary);">
        {#each timeFrames as tf}
          <button
            onclick={() => selectedTimeFrame = tf}
            class="px-2 py-1 rounded text-xs font-medium transition-colors"
            style="background: {selectedTimeFrame === tf ? 'var(--accent-blue)' : 'transparent'}; color: {selectedTimeFrame === tf ? 'white' : 'var(--text-secondary)'};">
            {tf}
          </button>
        {/each}
      </div>

      <button
        onclick={runAnalysis}
        disabled={!selectedServerId || !selectedSecurity || $analyzing}
        class="px-4 py-1.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-40"
        style="background: var(--accent-blue); color: white;">
        {$analyzing ? $t('ai.analyzing') : $t('ai.analyze')}
      </button>
    {/if}
  </div>

  <!-- Content -->
  {#if activeTab === 'analysis'}
    <div class="flex-1 grid grid-cols-[1fr_320px] gap-4 min-h-0">
      <!-- Signal + Reasons -->
      <div class="flex flex-col gap-4 overflow-auto">
        {#if $analysis}
          <!-- Signal card -->
          <div class="p-5 rounded-lg" style="background: var(--bg-secondary); border: 1px solid var(--border);">
            <div class="flex items-center gap-4 mb-4">
              <div class="text-3xl font-bold" style="color: {signalColor($analysis.signal.type)};">
                {$analysis.signal.type}
              </div>
              <div class="flex-1">
                <div class="text-sm mb-1" style="color: var(--text-secondary);">{$t('ai.confidence')}</div>
                <div class="h-3 rounded-full overflow-hidden" style="background: var(--bg-tertiary);">
                  <div class="h-full rounded-full transition-all"
                    style="width: {confidenceBar($analysis.signal.confidence)}; background: {signalColor($analysis.signal.type)};"></div>
                </div>
                <div class="text-xs mt-1" style="color: var(--text-secondary);">{confidenceBar($analysis.signal.confidence)}</div>
              </div>
              <div class="text-right">
                <div class="text-xs" style="color: var(--text-secondary);">{$analysis.security}</div>
                <div class="text-lg font-mono font-bold">{$analysis.lastPrice?.toLocaleString()}</div>
                <div class="text-xs" style="color: var(--text-secondary);">{$analysis.timeFrame} / {$analysis.candleCount} candles</div>
              </div>
            </div>
          </div>

          <!-- Reasons -->
          <div class="p-4 rounded-lg" style="background: var(--bg-secondary); border: 1px solid var(--border);">
            <h3 class="text-sm font-semibold mb-3" style="color: var(--text-secondary);">{$t('ai.reasons')}</h3>
            <div class="flex flex-col gap-2">
              {#each $analysis.signal.reasons as reason}
                <div class="flex items-start gap-2 text-sm">
                  <span class="mt-0.5" style="color: {signalColor($analysis.signal.type)};">
                    {#if reason.toLowerCase().includes('bullish') || reason.toLowerCase().includes('oversold') || reason.toLowerCase().includes('uptrend')}
                      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17l5-5 5 5M7 7l5 5 5-5"/></svg>
                    {:else if reason.toLowerCase().includes('bearish') || reason.toLowerCase().includes('overbought') || reason.toLowerCase().includes('downtrend')}
                      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 7l5 5 5-5M7 17l5-5 5 5"/></svg>
                    {:else}
                      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/></svg>
                    {/if}
                  </span>
                  <span>{reason}</span>
                </div>
              {/each}
            </div>
          </div>

          <!-- Patterns -->
          {#if $analysis.patterns && $analysis.patterns.length > 0}
            <div class="p-4 rounded-lg" style="background: var(--bg-secondary); border: 1px solid var(--border);">
              <h3 class="text-sm font-semibold mb-3" style="color: var(--text-secondary);">{$t('ai.patterns')}</h3>
              <div class="flex flex-wrap gap-2">
                {#each $analysis.patterns as pat}
                  <span class="px-3 py-1 rounded-full text-xs font-medium"
                    style="background: {pat.direction === 'bullish' ? 'rgba(22,163,74,0.15)' : pat.direction === 'bearish' ? 'rgba(220,38,38,0.15)' : 'rgba(148,163,184,0.15)'}; color: {pat.direction === 'bullish' ? 'var(--accent-green)' : pat.direction === 'bearish' ? 'var(--accent-red)' : 'var(--text-secondary)'};">
                    {pat.name} ({Math.round(pat.strength * 100)}%)
                  </span>
                {/each}
              </div>
            </div>
          {/if}
        {:else if $analyzing}
          <div class="flex items-center justify-center flex-1" style="color: var(--text-secondary);">
            <div class="flex items-center gap-3">
              <svg class="w-6 h-6 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10" stroke-opacity="0.25"/><path d="M12 2a10 10 0 019.95 9"/>
              </svg>
              <span class="text-lg">{$t('ai.analyzing')}</span>
            </div>
          </div>
        {:else}
          <div class="flex items-center justify-center flex-1 text-sm" style="color: var(--text-secondary);">
            {$t('ai.noSignal')}
          </div>
        {/if}
      </div>

      <!-- Indicators panel -->
      <div class="overflow-auto rounded-lg p-4" style="background: var(--bg-secondary); border: 1px solid var(--border);">
        <h3 class="text-sm font-semibold mb-3" style="color: var(--text-secondary);">{$t('ai.indicators')}</h3>
        {#if $analysis?.indicators}
          <div class="flex flex-col gap-2">
            {#each Object.entries($analysis.indicators) as [key, value]}
              {#if value !== null && value !== undefined}
                <div class="flex justify-between items-center py-1.5 border-b" style="border-color: var(--border);">
                  <span class="text-xs font-mono" style="color: var(--text-secondary);">{key}</span>
                  <span class="text-sm font-mono font-medium">
                    {typeof value === 'number' ? (Math.abs(value) > 1000 ? value.toLocaleString(undefined, {maximumFractionDigits: 2}) : value.toFixed(4)) : value}
                  </span>
                </div>
              {/if}
            {/each}
          </div>
        {:else}
          <div class="text-sm" style="color: var(--text-secondary);">{$t('common.noData')}</div>
        {/if}
      </div>
    </div>

  {:else}
    <!-- Chat tab -->
    <div class="flex-1 flex flex-col min-h-0 rounded-lg overflow-hidden" style="background: var(--bg-secondary); border: 1px solid var(--border);">
      <!-- Messages -->
      <div bind:this={chatContainer} class="flex-1 overflow-auto p-4 flex flex-col gap-3">
        {#if $chatMessages.length === 0}
          <div class="flex-1 flex items-center justify-center">
            <div class="text-center" style="color: var(--text-secondary);">
              <svg class="w-12 h-12 mx-auto mb-3 opacity-50" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M12 2a4 4 0 014 4v1h2a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V9a2 2 0 012-2h2V6a4 4 0 014-4z"/>
                <circle cx="9" cy="14" r="1.5" fill="currentColor"/><circle cx="15" cy="14" r="1.5" fill="currentColor"/>
              </svg>
              <p class="text-sm mb-1">AI Trading Assistant</p>
              <p class="text-xs">{$t('ai.noApiKey')}</p>
            </div>
          </div>
        {/if}

        {#each $chatMessages as msg}
          <div class="flex {msg.role === 'user' ? 'justify-end' : 'justify-start'}">
            <div class="max-w-[80%] px-4 py-2.5 rounded-2xl text-sm"
              style="background: {msg.role === 'user' ? 'var(--accent-blue)' : 'var(--bg-tertiary)'}; color: {msg.role === 'user' ? 'white' : 'var(--text-primary)'};">
              {#if msg.role === 'assistant'}
                {@html renderMarkdown(msg.content)}
              {:else}
                {msg.content}
              {/if}
            </div>
          </div>
        {/each}

        {#if $chatLoading}
          <div class="flex justify-start">
            <div class="px-4 py-2.5 rounded-2xl text-sm" style="background: var(--bg-tertiary); color: var(--text-secondary);">
              <span class="inline-flex gap-1">
                <span class="w-2 h-2 rounded-full animate-bounce" style="background: var(--text-secondary); animation-delay: 0ms;"></span>
                <span class="w-2 h-2 rounded-full animate-bounce" style="background: var(--text-secondary); animation-delay: 150ms;"></span>
                <span class="w-2 h-2 rounded-full animate-bounce" style="background: var(--text-secondary); animation-delay: 300ms;"></span>
              </span>
            </div>
          </div>
        {/if}
      </div>

      <!-- Input -->
      <div class="border-t p-3 flex gap-2" style="border-color: var(--border);">
        <input
          bind:value={chatInput}
          onkeydown={handleChatKeydown}
          placeholder={$t('ai.chatPlaceholder')}
          class="flex-1 px-4 py-2 rounded-xl text-sm outline-none"
          style="background: var(--bg-tertiary); border: 1px solid var(--border); color: var(--text-primary);"
        />
        <button
          onclick={handleSendChat}
          disabled={!chatInput.trim() || $chatLoading}
          class="px-4 py-2 rounded-xl text-sm font-medium transition-colors disabled:opacity-40"
          style="background: var(--accent-blue); color: white;">
          {$t('ai.send')}
        </button>
        <button
          onclick={clearChat}
          class="px-3 py-2 rounded-xl text-sm transition-colors"
          style="background: var(--bg-tertiary); color: var(--text-secondary); border: 1px solid var(--border);"
          title="Clear chat">
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
          </svg>
        </button>
      </div>
    </div>
  {/if}
</div>
