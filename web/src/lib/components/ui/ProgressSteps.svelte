<script lang="ts">
  interface Props {
    steps: string[];
    current: number;
  }

  let { steps, current }: Props = $props();
</script>

<div class="flex items-center gap-1 w-full px-2">
  {#each steps as step, i}
    <div class="flex items-center {i < steps.length - 1 ? 'flex-1' : ''}">
      <!-- Step circle -->
      <div class="flex flex-col items-center gap-1">
        <div
          class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-500"
          style={i < current
            ? 'background: var(--accent-green); color: #06080f; box-shadow: 0 0 12px rgba(0,229,160,0.4);'
            : i === current
              ? 'background: var(--gradient-blue); color: white; box-shadow: 0 0 16px var(--neon-blue);'
              : 'background: var(--bg-tertiary); color: var(--text-muted); border: 1px solid var(--border);'
          }
        >
          {#if i < current}
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          {:else}
            {i + 1}
          {/if}
        </div>
        <span
          class="text-[10px] whitespace-nowrap max-w-[60px] truncate text-center"
          style="color: {i <= current ? 'var(--text-primary)' : 'var(--text-muted)'};"
        >{step}</span>
      </div>

      <!-- Connecting line -->
      {#if i < steps.length - 1}
        <div class="flex-1 h-0.5 mx-1 rounded-full transition-all duration-500"
          style={i < current
            ? 'background: var(--accent-green); box-shadow: 0 0 4px rgba(0,229,160,0.3);'
            : 'background: var(--border);'
          }
        ></div>
      {/if}
    </div>
  {/each}
</div>
