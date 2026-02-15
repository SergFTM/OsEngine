<script lang="ts">
  import { Handle, Position } from '@xyflow/svelte';

  interface Props {
    id: string;
    data: {
      stopLossPercent: number;
      takeProfitPercent: number;
      maxPositionSize: number;
    };
  }

  let { id, data }: Props = $props();

  const handleStyle = 'background: var(--accent-blue); width: 10px; height: 10px;';

  const fields = [
    { key: 'stopLossPercent', label: 'Stop Loss %' },
    { key: 'takeProfitPercent', label: 'Take Profit %' },
    { key: 'maxPositionSize', label: 'Max Position' },
  ] as const;
</script>

<Handle type="target" position={Position.Left} style={handleStyle} />

<div class="glass neon-border-yellow" style="padding: 12px 16px; min-width: 180px; border-radius: var(--radius-md);">
  <div style="font-size: 11px; color: var(--accent-yellow); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 10px;">
    Risk Management
  </div>

  <div style="display: flex; flex-direction: column; gap: 8px;">
    {#each fields as field (field.key)}
      <div style="display: flex; align-items: center; gap: 6px;">
        <label
          style="font-size: 11px; color: var(--text-secondary); min-width: 80px;"
          for="{id}-{field.key}"
        >
          {field.label}
        </label>
        <input
          id="{id}-{field.key}"
          type="number"
          class="nodrag"
          bind:value={data[field.key]}
          step="0.1"
          min="0"
          style="
            flex: 1; padding: 4px 8px; border-radius: 6px; font-size: 12px;
            background: var(--bg-tertiary); border: 1px solid var(--border);
            color: var(--text-primary); outline: none; width: 70px;
          "
        />
      </div>
    {/each}
  </div>
</div>

<Handle type="source" position={Position.Right} style={handleStyle} />
