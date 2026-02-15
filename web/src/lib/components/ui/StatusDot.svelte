<script lang="ts">
  interface Props {
    status: 'connected' | 'disconnected' | 'connecting';
    size?: 'sm' | 'md';
  }

  let { status, size = 'sm' }: Props = $props();

  const sizeClass = size === 'sm' ? 'w-2 h-2' : 'w-3 h-3';

  const statusStyle = $derived(() => {
    switch (status) {
      case 'connected':
        return 'background: var(--accent-green); box-shadow: 0 0 8px rgba(0,229,160,0.6);';
      case 'disconnected':
        return 'background: var(--accent-red); box-shadow: 0 0 8px rgba(255,51,102,0.4);';
      case 'connecting':
        return 'background: var(--accent-yellow); box-shadow: 0 0 8px rgba(251,191,36,0.5);';
      default:
        return 'background: var(--text-muted);';
    }
  });
</script>

<span
  class="inline-block rounded-full {sizeClass} {status === 'connected' ? 'animate-pulse' : ''}"
  style={statusStyle()}
></span>
