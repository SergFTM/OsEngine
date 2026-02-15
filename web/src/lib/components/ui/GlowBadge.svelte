<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    color?: 'green' | 'red' | 'blue' | 'yellow' | 'purple' | 'cyan';
    pulse?: boolean;
    children: Snippet;
  }

  let { color = 'blue', pulse = false, children }: Props = $props();

  const colorMap: Record<string, { bg: string; text: string; glow: string }> = {
    green:  { bg: 'rgba(0, 229, 160, 0.15)',  text: 'var(--accent-green)',  glow: 'rgba(0, 229, 160, 0.25)' },
    red:    { bg: 'rgba(255, 51, 102, 0.15)',  text: 'var(--accent-red)',    glow: 'rgba(255, 51, 102, 0.25)' },
    blue:   { bg: 'rgba(59, 130, 246, 0.15)',  text: 'var(--accent-blue)',   glow: 'rgba(59, 130, 246, 0.25)' },
    yellow: { bg: 'rgba(251, 191, 36, 0.15)',  text: 'var(--accent-yellow)', glow: 'rgba(251, 191, 36, 0.25)' },
    purple: { bg: 'rgba(168, 85, 247, 0.15)',  text: 'var(--accent-purple)', glow: 'rgba(168, 85, 247, 0.25)' },
    cyan:   { bg: 'rgba(6, 182, 212, 0.15)',   text: 'var(--accent-cyan)',   glow: 'rgba(6, 182, 212, 0.25)' },
  };

  const c = $derived(colorMap[color] || colorMap.blue);
</script>

<span
  class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
  style="background: {c.bg}; color: {c.text}; box-shadow: 0 0 8px {c.glow};"
>
  {#if pulse}
    <span
      class="w-1.5 h-1.5 rounded-full animate-pulse"
      style="background: {c.text}; box-shadow: 0 0 6px {c.glow};"
    ></span>
  {/if}
  {@render children()}
</span>
