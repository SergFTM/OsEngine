<script lang="ts">
  interface Props {
    value: number;
    duration?: number;
    prefix?: string;
    suffix?: string;
    decimals?: number;
    class?: string;
  }

  let { value, duration = 1000, prefix = '', suffix = '', decimals = 0, class: className = '' }: Props = $props();
  let displayed = $state(0);

  $effect(() => {
    const target = value;
    const start = displayed;
    const diff = target - start;
    if (Math.abs(diff) < 0.001) return;
    const startTime = performance.now();

    function step(now: number) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      displayed = start + diff * eased;
      if (progress < 1) requestAnimationFrame(step);
      else displayed = target;
    }
    requestAnimationFrame(step);
  });
</script>

<span class="tabular-nums {className}">{prefix}{displayed.toFixed(decimals)}{suffix}</span>
