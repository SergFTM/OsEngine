<script lang="ts">
  import { Handle, Position } from '@xyflow/svelte';

  interface Props {
    id: string;
    data: {
      orderType: string;
    };
  }

  let { id, data }: Props = $props();

  const handleStyle = 'background: var(--accent-blue); width: 10px; height: 10px;';

  const orderTypes = ['Market', 'Limit'];
</script>

<Handle type="target" position={Position.Left} style={handleStyle} />

<div class="glass neon-border-cyan" style="padding: 12px 16px; min-width: 160px; border-radius: var(--radius-md);">
  <div style="font-size: 11px; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px;">
    Order
  </div>

  <select
    class="nodrag"
    bind:value={data.orderType}
    style="
      width: 100%; padding: 6px 10px; border-radius: 6px; font-size: 12px;
      background: var(--bg-tertiary); border: 1px solid var(--border);
      color: var(--text-primary); outline: none;
    "
  >
    {#each orderTypes as ot}
      <option value={ot}>{ot}</option>
    {/each}
  </select>

  <div
    style="
      margin-top: 8px; text-align: center; font-size: 10px;
      color: var(--accent-cyan); text-shadow: 0 0 8px var(--neon-cyan);
    "
  >
    Terminal Node
  </div>
</div>
