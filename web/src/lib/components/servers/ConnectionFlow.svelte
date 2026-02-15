<script lang="ts">
  import { onMount } from 'svelte';
  import ExchangeCard from './ExchangeCard.svelte';
  import ProgressSteps from '$lib/components/ui/ProgressSteps.svelte';
  import NeonButton from '$lib/components/ui/NeonButton.svelte';
  import ExchangeIcon from '$lib/components/ui/ExchangeIcon.svelte';
  import CelebrationEffect from '$lib/components/ui/CelebrationEffect.svelte';
  import {
    serverTypes,
    loadServerTypes,
    createServer,
    updateServer,
    connectServer,
    type ServerType
  } from '$lib/stores/servers.js';

  interface Props {
    onclose: () => void;
  }

  let { onclose }: Props = $props();

  const STEPS = ['Exchange', 'API Keys', 'Connecting', 'Done'];

  let step = $state(0);
  let selectedType = $state<ServerType | null>(null);
  let filterCategory = $state('');
  let searchQuery = $state('');
  let apiKey = $state('');
  let secretKey = $state('');
  let createdServerId = $state<string | null>(null);
  let connectingProgress = $state(0);
  let connectError = $state('');
  let showCelebration = $state(false);

  onMount(() => {
    loadServerTypes();
  });

  const categories = $derived([...new Set($serverTypes.map(s => s.category || 'Other'))]);

  const filteredTypes = $derived(function () {
    let list = $serverTypes;
    if (filterCategory) {
      list = list.filter(s => (s.category || 'Other') === filterCategory);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(s => s.name.toLowerCase().includes(q) || s.type.toLowerCase().includes(q));
    }
    return list;
  }());

  function handleSelectExchange(st: ServerType) {
    selectedType = st;
  }

  function handleNextFromExchange() {
    if (!selectedType) return;
    step = 1;
  }

  async function handleSubmitKeys() {
    if (!selectedType) return;
    step = 2;
    connectError = '';
    connectingProgress = 0;

    try {
      // Step 1: Create the server
      connectingProgress = 20;
      const server = await createServer(selectedType.type);
      createdServerId = server.id;
      connectingProgress = 40;

      // Step 2: Update with API keys
      if (apiKey || secretKey) {
        await updateServer(server.id, { apiKey, secretKey });
      }
      connectingProgress = 60;

      // Step 3: Connect
      await connectServer(server.id);
      connectingProgress = 100;

      // Brief pause for visual satisfaction
      await new Promise(resolve => setTimeout(resolve, 600));

      step = 3;
      showCelebration = true;
    } catch (e: any) {
      connectError = e.message || 'Connection failed. Please check your credentials.';
      connectingProgress = 0;
      step = 1;
    }
  }

  function handleSkipKeys() {
    apiKey = '';
    secretKey = '';
    handleSubmitKeys();
  }

  function handleClose() {
    onclose();
  }

  function handleBackdropClick(e: MouseEvent) {
    if (e.target === e.currentTarget) {
      handleClose();
    }
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      handleClose();
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<CelebrationEffect active={showCelebration} />

<!-- Modal overlay -->
<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  class="fixed inset-0 z-50 flex items-center justify-center scale-in"
  style="background: rgba(6, 8, 15, 0.85); backdrop-filter: blur(8px);"
  onclick={handleBackdropClick}
>
  <div
    class="w-full max-w-3xl glass-strong p-0 max-h-[85vh] flex flex-col"
    style="border-radius: var(--radius-xl); box-shadow: 0 0 60px rgba(59, 130, 246, 0.15), 0 25px 80px rgba(0, 0, 0, 0.6);"
  >
    <!-- Header -->
    <div class="flex items-center justify-between px-6 pt-6 pb-4">
      <h2 class="text-lg font-bold shimmer-text">Connect Exchange</h2>
      <button
        onclick={handleClose}
        class="p-2 rounded-lg transition-colors"
        style="background: var(--bg-tertiary); color: var(--text-secondary);"
        aria-label="Close"
      >
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M18 6L6 18M6 6l12 12"/>
        </svg>
      </button>
    </div>

    <!-- Progress Steps -->
    <div class="px-6 pb-4">
      <ProgressSteps steps={STEPS} current={step} />
    </div>

    <!-- Content -->
    <div class="flex-1 overflow-y-auto px-6 pb-6">

      <!-- Step 0: Choose Exchange -->
      {#if step === 0}
        <div class="space-y-4 fade-in">
          <!-- Search -->
          <div class="relative">
            <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style="color: var(--text-muted);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"/>
              <line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              type="text"
              bind:value={searchQuery}
              placeholder="Search exchanges..."
              class="w-full pl-10 pr-4 py-2.5 rounded-lg text-sm outline-none transition-colors"
              style="background: var(--bg-tertiary); border: 1px solid var(--border); color: var(--text-primary);"
            />
          </div>

          <!-- Category filter -->
          <div class="flex gap-1.5 flex-wrap">
            <button
              onclick={() => filterCategory = ''}
              class="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200"
              style="
                background: {filterCategory === '' ? 'var(--gradient-blue)' : 'var(--bg-tertiary)'};
                color: {filterCategory === '' ? 'white' : 'var(--text-secondary)'};
                {filterCategory === '' ? 'box-shadow: 0 0 10px var(--neon-blue);' : ''}
              "
            >
              All
            </button>
            {#each categories as cat}
              <button
                onclick={() => filterCategory = cat}
                class="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200"
                style="
                  background: {filterCategory === cat ? 'var(--gradient-blue)' : 'var(--bg-tertiary)'};
                  color: {filterCategory === cat ? 'white' : 'var(--text-secondary)'};
                  {filterCategory === cat ? 'box-shadow: 0 0 10px var(--neon-blue);' : ''}
                "
              >
                {cat}
              </button>
            {/each}
          </div>

          <!-- Exchange Grid -->
          <div class="grid grid-cols-3 gap-3 max-h-[40vh] overflow-y-auto pr-1">
            {#each filteredTypes as st (st.type)}
              <ExchangeCard
                type={st.type}
                name={st.name}
                category={st.category || 'Other'}
                selected={selectedType?.type === st.type}
                onclick={() => handleSelectExchange(st)}
              />
            {/each}
          </div>

          {#if filteredTypes.length === 0}
            <div class="text-center py-8">
              <p class="text-sm" style="color: var(--text-muted);">No exchanges match your search.</p>
            </div>
          {/if}

          <!-- Footer -->
          <div class="flex justify-end gap-3 pt-2">
            <NeonButton variant="ghost" onclick={handleClose}>Cancel</NeonButton>
            <NeonButton variant="primary" onclick={handleNextFromExchange} disabled={!selectedType}>
              Continue
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </NeonButton>
          </div>
        </div>
      {/if}

      <!-- Step 1: API Keys -->
      {#if step === 1}
        <div class="space-y-5 fade-in">
          <!-- Selected exchange recap -->
          {#if selectedType}
            <div class="flex items-center gap-3 p-4 rounded-xl" style="background: var(--bg-tertiary); border: 1px solid var(--border);">
              <ExchangeIcon type={selectedType.type} size="md" />
              <div>
                <div class="font-semibold text-sm" style="color: var(--text-primary);">{selectedType.name}</div>
                <div class="text-xs" style="color: var(--text-secondary);">{selectedType.category || 'Exchange'}</div>
              </div>
            </div>
          {/if}

          <!-- Lock visual header -->
          <div class="text-center py-3">
            <div
              class="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-3"
              style="background: rgba(59, 130, 246, 0.1); border: 1px solid rgba(59, 130, 246, 0.2); box-shadow: 0 0 24px var(--neon-blue);"
            >
              <svg class="w-8 h-8" style="color: var(--accent-blue);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0110 0v4"/>
                <circle cx="12" cy="16" r="1"/>
              </svg>
            </div>
            <h3 class="font-semibold text-sm" style="color: var(--text-primary);">Enter Your API Credentials</h3>
            <p class="text-xs mt-1" style="color: var(--text-muted);">
              Your keys are stored locally and never leave this device.
            </p>
          </div>

          {#if connectError}
            <div
              class="p-3 rounded-lg text-xs flex items-center gap-2"
              style="background: rgba(255, 51, 102, 0.1); border: 1px solid rgba(255, 51, 102, 0.2); color: var(--accent-red);"
            >
              <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>
              </svg>
              {connectError}
            </div>
          {/if}

          <!-- API Key input -->
          <div>
            <label for="flow-api-key" class="text-xs font-medium block mb-1.5" style="color: var(--text-secondary);">
              API Key
            </label>
            <input
              id="flow-api-key"
              type="text"
              bind:value={apiKey}
              placeholder="Paste your API key"
              class="w-full px-4 py-3 rounded-lg text-sm outline-none font-mono transition-all duration-200"
              style="background: var(--bg-tertiary); border: 1px solid var(--border); color: var(--text-primary);"
            />
          </div>

          <!-- Secret Key input -->
          <div>
            <label for="flow-secret-key" class="text-xs font-medium block mb-1.5" style="color: var(--text-secondary);">
              Secret Key
            </label>
            <input
              id="flow-secret-key"
              type="password"
              bind:value={secretKey}
              placeholder="Paste your secret key"
              class="w-full px-4 py-3 rounded-lg text-sm outline-none font-mono transition-all duration-200"
              style="background: var(--bg-tertiary); border: 1px solid var(--border); color: var(--text-primary);"
            />
          </div>

          <!-- Security notice -->
          <div
            class="p-3 rounded-lg text-xs flex items-center gap-2"
            style="background: rgba(251, 191, 36, 0.08); border: 1px solid rgba(251, 191, 36, 0.15); color: var(--accent-yellow);"
          >
            <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
            Only use API keys with restricted trading permissions. Never share your keys.
          </div>

          <!-- Footer -->
          <div class="flex justify-between pt-2">
            <NeonButton variant="ghost" onclick={() => { step = 0; connectError = ''; }}>
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M19 12H5M12 19l-7-7 7-7"/>
              </svg>
              Back
            </NeonButton>
            <div class="flex gap-2">
              <NeonButton variant="ghost" size="sm" onclick={handleSkipKeys}>
                Skip for Now
              </NeonButton>
              <NeonButton variant="primary" onclick={handleSubmitKeys}>
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
                Connect
              </NeonButton>
            </div>
          </div>
        </div>
      {/if}

      <!-- Step 2: Connecting Animation -->
      {#if step === 2}
        <div class="flex flex-col items-center justify-center py-12 gap-6 fade-in">
          {#if selectedType}
            <div class="relative">
              <div class="connecting-ring">
                <ExchangeIcon type={selectedType.type} size="lg" />
              </div>
            </div>
          {/if}

          <div class="text-center">
            <h3 class="font-semibold text-base neon-text-blue">
              Connecting to {selectedType?.name || 'Exchange'}...
            </h3>
            <p class="text-xs mt-1" style="color: var(--text-muted);">
              Establishing secure connection
            </p>
          </div>

          <!-- Progress bar -->
          <div class="w-64">
            <div
              class="h-1.5 rounded-full overflow-hidden"
              style="background: var(--bg-tertiary);"
            >
              <div
                class="h-full rounded-full transition-all duration-500"
                style="
                  width: {connectingProgress}%;
                  background: var(--gradient-blue);
                  box-shadow: 0 0 8px var(--neon-blue);
                "
              ></div>
            </div>
            <div class="text-xs text-center mt-2" style="color: var(--text-muted);">
              {connectingProgress}%
            </div>
          </div>

          {#if connectingProgress < 40}
            <p class="text-xs" style="color: var(--text-secondary);">Creating server instance...</p>
          {:else if connectingProgress < 70}
            <p class="text-xs" style="color: var(--text-secondary);">Configuring API credentials...</p>
          {:else}
            <p class="text-xs" style="color: var(--text-secondary);">Establishing connection...</p>
          {/if}
        </div>
      {/if}

      <!-- Step 3: Success -->
      {#if step === 3}
        <div class="flex flex-col items-center justify-center py-10 gap-5 fade-in">
          <!-- Success checkmark -->
          <div
            class="w-20 h-20 rounded-full flex items-center justify-center scale-in"
            style="background: rgba(0, 229, 160, 0.15); border: 2px solid rgba(0, 229, 160, 0.3); box-shadow: 0 0 32px rgba(0, 229, 160, 0.3);"
          >
            <svg class="w-10 h-10" style="color: var(--accent-green);" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>

          <div class="text-center">
            <h3 class="font-bold text-lg neon-text-green">
              Connected Successfully!
            </h3>
            <p class="text-sm mt-1" style="color: var(--text-secondary);">
              {selectedType?.name || 'Exchange'} is now ready to trade.
            </p>
          </div>

          {#if selectedType}
            <div
              class="flex items-center gap-3 px-5 py-3 rounded-xl"
              style="background: var(--bg-tertiary); border: 1px solid rgba(0, 229, 160, 0.2);"
            >
              <ExchangeIcon type={selectedType.type} size="sm" />
              <div>
                <div class="text-sm font-medium" style="color: var(--text-primary);">{selectedType.name}</div>
                <div class="flex items-center gap-1.5 mt-0.5">
                  <StatusDot status="connected" size="sm" />
                  <span class="text-xs" style="color: var(--accent-green);">Online</span>
                </div>
              </div>
            </div>
          {/if}

          <div class="pt-4">
            <NeonButton variant="success" onclick={handleClose}>
              Done
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M5 13l4 4L19 7"/>
              </svg>
            </NeonButton>
          </div>
        </div>
      {/if}
    </div>
  </div>
</div>

<style>
  @keyframes ring-pulse {
    0%, 100% {
      box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4), 0 0 0 0 rgba(59, 130, 246, 0.2);
    }
    50% {
      box-shadow: 0 0 0 12px rgba(59, 130, 246, 0), 0 0 0 24px rgba(59, 130, 246, 0);
    }
  }

  .connecting-ring {
    padding: 16px;
    border-radius: 20px;
    border: 2px solid rgba(59, 130, 246, 0.3);
    animation: ring-pulse 2s ease-in-out infinite;
  }
</style>
