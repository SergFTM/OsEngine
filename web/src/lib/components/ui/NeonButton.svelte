<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    variant?: 'primary' | 'success' | 'danger' | 'ghost' | 'gradient';
    size?: 'sm' | 'md' | 'lg';
    disabled?: boolean;
    loading?: boolean;
    onclick?: (e: MouseEvent) => void;
    class?: string;
    type?: 'button' | 'submit';
    children: Snippet;
  }

  let { variant = 'primary', size = 'md', disabled = false, loading = false,
        onclick, class: className = '', type = 'button', children }: Props = $props();

  const sizeClass = $derived(() => {
    switch (size) {
      case 'sm': return 'px-3 py-1.5 text-xs gap-1.5';
      case 'lg': return 'px-6 py-3 text-base gap-2.5';
      default: return 'px-4 py-2 text-sm gap-2';
    }
  });

  const variantStyle = $derived(() => {
    switch (variant) {
      case 'primary':
        return 'background: var(--gradient-blue); color: white; box-shadow: 0 0 15px var(--neon-blue); border: none;';
      case 'success':
        return 'background: var(--gradient-green); color: #06080f; box-shadow: 0 0 15px var(--neon-green); border: none;';
      case 'danger':
        return 'background: var(--accent-red); color: white; box-shadow: 0 0 12px var(--neon-red); border: none;';
      case 'ghost':
        return 'background: transparent; border: 1px solid var(--border); color: var(--text-secondary);';
      case 'gradient':
        return 'background: var(--gradient-purple); color: white; box-shadow: 0 0 15px var(--neon-purple); border: none;';
      default:
        return '';
    }
  });
</script>

<button
  {type}
  {onclick}
  disabled={disabled || loading}
  class="relative inline-flex items-center justify-center rounded-lg font-medium
         transition-all duration-300 active:scale-95
         disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100
         hover:brightness-110 hover:-translate-y-0.5
         {sizeClass()} {className}"
  style={variantStyle()}
>
  {#if loading}
    <svg class="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" stroke-dasharray="32" stroke-linecap="round" />
    </svg>
  {/if}
  {@render children()}
</button>
