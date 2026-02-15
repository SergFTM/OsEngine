<script lang="ts">
  import { Handle, Position } from '@xyflow/svelte';

  interface Props {
    id: string;
    data: {
      filterType: string;
      value: number | string;
    };
  }

  let { id, data }: Props = $props();

  const handleStyle = 'background: var(--accent-blue); width: 10px; height: 10px;';

  const filterTypes = [
    { value: 'time_range', label: 'Time Range' },
    { value: 'volume_min', label: 'Min Volume' },
    { value: 'volatility_min', label: 'Min Volatility' },
  ];

  function getPlaceholder(type: string): string {
    switch (type) {
      case 'time_range': return '09:00-16:00';
      case 'volume_min': return '1000000';
      case 'volatility_min': return '0.02';
      default: return '0';
    }
  }

  const placeholder = $derived(getPlaceholder(data.filterType));
</script>

<Handle type="target" position={Position.Left} style={handleStyle} />

<div class="glass neon-border-yellow" style="padding: 12px 16px; min-width: 170px; border-radius: var(--radius-md);">
  <div style="font-size: 11px; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px;">
    Filter
  </div>

  <select
    class="nodrag"
    bind:value={data.filterType}
    style="
      width: 100%; padding: 6px 10px; border-radius: 6px; font-size: 12px;
      background: var(--bg-tertiary); border: 1px solid var(--border);
      color: var(--text-primary); outline: none; margin-bottom: 8px;
    "
  >
    {#each filterTypes as ft}
      <option value={ft.value}>{ft.label}</option>
    {/each}
  </select>

  <div style="display: flex; align-items: center; gap: 6px;">
    <label
      style="font-size: 11px; color: var(--text-secondary); min-width: 35px;"
      for="{id}-value"
    >
      Value
    </label>
    <input
      id="{id}-value"
      type="text"
      class="nodrag"
      bind:value={data.value}
      placeholder={placeholder}
      style="
        flex: 1; padding: 4px 8px; border-radius: 6px; font-size: 12px;
        background: var(--bg-tertiary); border: 1px solid var(--border);
        color: var(--text-primary); outline: none;
      "
    />
  </div>
</div>

<Handle type="source" position={Position.Right} style={handleStyle} />
