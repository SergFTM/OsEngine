<script lang="ts">
  import { Handle, Position } from '@xyflow/svelte';

  interface Props {
    id: string;
    data: {
      exchangeType: string;
      securityName: string;
    };
  }

  let { id, data }: Props = $props();

  const handleStyle = 'background: var(--accent-blue); width: 10px; height: 10px;';

  const exchangeInitial = $derived(data.exchangeType?.charAt(0)?.toUpperCase() ?? 'E');
</script>

<div class="glass neon-border-blue" style="padding: 12px 16px; min-width: 180px; border-radius: var(--radius-md);">
  <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
    <div
      style="
        width: 32px; height: 32px; border-radius: 8px;
        background: var(--gradient-blue);
        display: flex; align-items: center; justify-content: center;
        font-weight: 700; font-size: 14px; color: white;
      "
    >
      {exchangeInitial}
    </div>
    <div>
      <div style="font-size: 11px; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.5px;">
        Exchange
      </div>
      <div style="font-size: 13px; font-weight: 600; color: var(--text-primary);">
        {data.exchangeType}
      </div>
    </div>
  </div>

  <input
    type="text"
    class="nodrag"
    bind:value={data.securityName}
    placeholder="Security name"
    style="
      width: 100%; padding: 6px 10px; border-radius: 6px; font-size: 12px;
      background: var(--bg-tertiary); border: 1px solid var(--border);
      color: var(--text-primary); outline: none;
    "
  />
</div>

<Handle type="source" position={Position.Right} style={handleStyle} />
