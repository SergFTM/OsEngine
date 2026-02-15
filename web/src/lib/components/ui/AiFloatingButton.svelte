<script lang="ts">
  import { chatMessages, chatLoading, sendChatMessage, clearChat } from '$lib/stores/ai.js';
  import { locale } from '$lib/i18n/index.js';
  import GlassCard from './GlassCard.svelte';
  import NeonButton from './NeonButton.svelte';

  let open = $state(false);
  let input = $state('');
  let messagesEl: HTMLDivElement;

  async function handleSend() {
    if (!input.trim() || $chatLoading) return;
    const msg = input;
    input = '';
    await sendChatMessage(msg);
    if (messagesEl) {
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }
</script>

<!-- Floating AI Button -->
<button
  onclick={() => open = !open}
  class="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full flex items-center justify-center
         transition-all duration-300 hover:scale-110 active:scale-95"
  style="background: var(--gradient-purple); box-shadow: 0 0 20px var(--neon-purple), 0 0 40px rgba(168,85,247,0.2);"
>
  {#if open}
    <svg class="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M18 6L6 18M6 6l12 12"/>
    </svg>
  {:else}
    <svg class="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M12 2a4 4 0 014 4v1h2a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V9a2 2 0 012-2h2V6a4 4 0 014-4z"/>
      <circle cx="9" cy="14" r="1.5" fill="currentColor"/>
      <circle cx="15" cy="14" r="1.5" fill="currentColor"/>
    </svg>
  {/if}
</button>

<!-- Chat Panel -->
{#if open}
  <div
    class="fixed bottom-24 right-6 z-50 w-96 h-[500px] glass-strong rounded-xl flex flex-col overflow-hidden scale-in"
    style="box-shadow: 0 0 30px rgba(168,85,247,0.2), 0 0 60px rgba(168,85,247,0.1);"
  >
    <!-- Header -->
    <div class="px-4 py-3 flex items-center justify-between border-b" style="border-color: var(--border);">
      <div class="flex items-center gap-2">
        <div class="w-6 h-6 rounded-full flex items-center justify-center"
          style="background: var(--gradient-purple); box-shadow: 0 0 8px var(--neon-purple);">
          <svg class="w-3 h-3 text-white" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="9" cy="14" r="2"/><circle cx="15" cy="14" r="2"/>
          </svg>
        </div>
        <span class="text-sm font-medium neon-text-purple">AI Assistant</span>
      </div>
      <button onclick={() => clearChat()} class="text-xs" style="color: var(--text-muted);">
        {$locale === 'ru' ? 'Очистить' : 'Clear'}
      </button>
    </div>

    <!-- Messages -->
    <div bind:this={messagesEl} class="flex-1 overflow-auto p-3 space-y-3">
      {#if $chatMessages.length === 0}
        <div class="flex items-center justify-center h-full">
          <p class="text-sm text-center" style="color: var(--text-muted);">
            {$locale === 'ru' ? 'Спросите AI про рынок, стратегии или настройку...' : 'Ask AI about markets, strategies, or setup...'}
          </p>
        </div>
      {/if}
      {#each $chatMessages as msg}
        <div class="flex {msg.role === 'user' ? 'justify-end' : 'justify-start'}">
          <div
            class="max-w-[80%] px-3 py-2 rounded-lg text-sm"
            style={msg.role === 'user'
              ? 'background: rgba(59,130,246,0.2); color: var(--text-primary); border: 1px solid rgba(59,130,246,0.2);'
              : 'background: var(--bg-tertiary); color: var(--text-secondary); border: 1px solid var(--border);'}
          >
            {msg.content}
          </div>
        </div>
      {/each}
      {#if $chatLoading}
        <div class="flex justify-start">
          <div class="px-3 py-2 rounded-lg text-sm" style="background: var(--bg-tertiary); color: var(--text-muted);">
            <span class="inline-flex gap-1">
              <span class="w-1.5 h-1.5 rounded-full animate-bounce" style="background: var(--accent-purple); animation-delay: 0ms;"></span>
              <span class="w-1.5 h-1.5 rounded-full animate-bounce" style="background: var(--accent-purple); animation-delay: 150ms;"></span>
              <span class="w-1.5 h-1.5 rounded-full animate-bounce" style="background: var(--accent-purple); animation-delay: 300ms;"></span>
            </span>
          </div>
        </div>
      {/if}
    </div>

    <!-- Input -->
    <div class="px-3 py-2 border-t" style="border-color: var(--border);">
      <div class="flex gap-2">
        <input
          type="text"
          bind:value={input}
          onkeydown={handleKeydown}
          placeholder={$locale === 'ru' ? 'Спросите AI...' : 'Ask AI...'}
          class="flex-1 px-3 py-2 rounded-lg text-sm outline-none"
          style="background: var(--bg-tertiary); border: 1px solid var(--border); color: var(--text-primary);"
        />
        <NeonButton variant="gradient" size="sm" onclick={handleSend} loading={$chatLoading}>
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
          </svg>
        </NeonButton>
      </div>
    </div>
  </div>
{/if}
