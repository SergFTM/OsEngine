<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    variant?: 'default' | 'strong' | 'neon-blue' | 'neon-green' | 'neon-purple' | 'neon-red' | 'neon-cyan';
    padding?: string;
    class?: string;
    hover?: boolean;
    children: Snippet;
  }

  let { variant = 'default', padding = 'p-5', hover = false, class: className = '', children }: Props = $props();

  const variantClass = $derived(() => {
    switch (variant) {
      case 'strong': return 'glass-strong';
      case 'neon-blue': return 'glass neon-border-blue';
      case 'neon-green': return 'glass neon-border-green';
      case 'neon-purple': return 'glass neon-border-purple';
      case 'neon-red': return 'glass neon-border-red';
      case 'neon-cyan': return 'glass neon-border-cyan';
      default: return 'glass';
    }
  });
</script>

<div class="{variantClass()} {padding} {hover ? 'glow-hover cursor-pointer' : ''} {className}">
  {@render children()}
</div>
