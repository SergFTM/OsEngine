<script lang="ts">
  import { Handle, Position } from '@xyflow/svelte';

  interface Props {
    id: string;
    data: {
      condition: string;
      threshold: number;
    };
  }

  let { id, data }: Props = $props();

  const handleStyle = 'background: var(--accent-blue); width: 10px; height: 10px;';

  const conditions = [
    { value: 'crosses_above', label: 'Crosses Above' },
    { value: 'crosses_below', label: 'Crosses Below' },
    { value: 'greater_than', label: 'Greater Than' },
    { value: 'less_than', label: 'Less Than' },
  ];
</script>

<Handle
  type="target"
  position={Position.Left}
  id="input-a"
  style="{handleStyle} top: 30%;"
/>
<Handle
  type="target"
  position={Position.Left}
  id="input-b"
  style="{handleStyle} top: 70%;"
/>

<div class="glass neon-border-green" style="padding: 12px 16px; min-width: 170px; border-radius: var(--radius-md);">
  <div style="font-size: 11px; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px;">
    Signal
  </div>

  <select
    class="nodrag"
    bind:value={data.condition}
    style="
      width: 100%; padding: 6px 10px; border-radius: 6px; font-size: 12px;
      background: var(--bg-tertiary); border: 1px solid var(--border);
      color: var(--text-primary); outline: none; margin-bottom: 8px;
    "
  >
    {#each conditions as cond}
      <option value={cond.value}>{cond.label}</option>
    {/each}
  </select>

  <div style="display: flex; align-items: center; gap: 6px;">
    <label
      style="font-size: 11px; color: var(--text-secondary); min-width: 55px;"
      for="{id}-threshold"
    >
      Threshold
    </label>
    <input
      id="{id}-threshold"
      type="number"
      class="nodrag"
      bind:value={data.threshold}
      placeholder="0"
      step="0.01"
      style="
        flex: 1; padding: 4px 8px; border-radius: 6px; font-size: 12px;
        background: var(--bg-tertiary); border: 1px solid var(--border);
        color: var(--text-primary); outline: none;
      "
    />
  </div>
</div>

<Handle type="source" position={Position.Right} style={handleStyle} />
