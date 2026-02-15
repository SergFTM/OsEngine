<script lang="ts">
  import ExchangeIcon from '$lib/components/ui/ExchangeIcon.svelte';
  import GlowBadge from '$lib/components/ui/GlowBadge.svelte';

  interface Props {
    type: string;
    name: string;
    category: string;
    selected: boolean;
    onclick: () => void;
  }

  let { type, name, category, selected, onclick }: Props = $props();

  let cardEl: HTMLButtonElement | undefined = $state(undefined);
  let rotateX = $state(0);
  let rotateY = $state(0);
  let glowX = $state(50);
  let glowY = $state(50);
  let isHovering = $state(false);

  function handleMouseMove(e: MouseEvent) {
    if (!cardEl) return;
    const rect = cardEl.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    rotateY = ((x - centerX) / centerX) * 12;
    rotateX = ((centerY - y) / centerY) * 12;
    glowX = (x / rect.width) * 100;
    glowY = (y / rect.height) * 100;
  }

  function handleMouseEnter() {
    isHovering = true;
  }

  function handleMouseLeave() {
    isHovering = false;
    rotateX = 0;
    rotateY = 0;
    glowX = 50;
    glowY = 50;
  }

  const categoryColor = $derived(function (): 'green' | 'blue' | 'purple' | 'cyan' | 'yellow' {
    const lower = category.toLowerCase();
    if (lower.includes('crypto')) return 'cyan';
    if (lower.includes('stock') || lower.includes('equity')) return 'green';
    if (lower.includes('futures') || lower.includes('deriv')) return 'purple';
    if (lower.includes('forex')) return 'yellow';
    return 'blue';
  }());
</script>

<button
  bind:this={cardEl}
  {onclick}
  onmousemove={handleMouseMove}
  onmouseenter={handleMouseEnter}
  onmouseleave={handleMouseLeave}
  class="exchange-card glass p-4 text-left cursor-pointer transition-all duration-300
         {selected ? 'animated-border' : ''}
         {isHovering ? 'z-10' : ''}"
  style="
    perspective: 800px;
    transform: perspective(800px) rotateX({rotateX}deg) rotateY({rotateY}deg);
    transform-style: preserve-3d;
    {selected
      ? 'box-shadow: 0 0 24px var(--neon-blue), 0 8px 32px rgba(0,0,0,0.5);'
      : isHovering
        ? 'box-shadow: 0 0 16px rgba(59,130,246,0.15), 0 8px 24px rgba(0,0,0,0.3);'
        : ''}
  "
>
  <!-- Glow follow effect -->
  {#if isHovering}
    <div
      class="absolute inset-0 rounded-xl pointer-events-none opacity-30"
      style="
        background: radial-gradient(
          circle at {glowX}% {glowY}%,
          rgba(59, 130, 246, 0.25) 0%,
          transparent 60%
        );
      "
    ></div>
  {/if}

  <div class="relative flex flex-col items-center gap-3" style="transform: translateZ(20px);">
    <ExchangeIcon {type} size="lg" />

    <div class="text-center">
      <div class="font-semibold text-sm" style="color: var(--text-primary);">
        {name}
      </div>
      {#if category}
        <div class="mt-1.5">
          <GlowBadge color={categoryColor}>{category}</GlowBadge>
        </div>
      {/if}
    </div>
  </div>

  {#if selected}
    <div class="absolute top-2 right-2">
      <div
        class="w-5 h-5 rounded-full flex items-center justify-center"
        style="background: var(--gradient-blue); box-shadow: 0 0 8px var(--neon-blue);"
      >
        <svg class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="white" stroke-width="3">
          <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>
    </div>
  {/if}
</button>

<style>
  .exchange-card {
    position: relative;
    overflow: hidden;
    min-height: 130px;
    display: flex;
    align-items: center;
    justify-content: center;
    will-change: transform;
  }
</style>
