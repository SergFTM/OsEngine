<script lang="ts">
  import { Handle, Position } from '@xyflow/svelte';

  interface Props {
    id: string;
    data: {
      indicatorType: string;
      period?: number;
      fast?: number;
      slow?: number;
      signal?: number;
      deviation?: number;
      kPeriod?: number;
      dPeriod?: number;
    };
  }

  let { id, data }: Props = $props();

  const handleStyle = 'background: var(--accent-blue); width: 10px; height: 10px;';

  const indicatorTypes = ['SMA', 'EMA', 'RSI', 'MACD', 'Bollinger', 'Stochastic', 'ATR', 'CCI'];

  function getParameterFields(type: string): Array<{ key: string; label: string; defaultValue: number }> {
    switch (type) {
      case 'MACD':
        return [
          { key: 'fast', label: 'Fast', defaultValue: 12 },
          { key: 'slow', label: 'Slow', defaultValue: 26 },
          { key: 'signal', label: 'Signal', defaultValue: 9 },
        ];
      case 'Bollinger':
        return [
          { key: 'period', label: 'Period', defaultValue: 20 },
          { key: 'deviation', label: 'Dev', defaultValue: 2 },
        ];
      case 'Stochastic':
        return [
          { key: 'kPeriod', label: '%K', defaultValue: 14 },
          { key: 'dPeriod', label: '%D', defaultValue: 3 },
        ];
      default:
        return [{ key: 'period', label: 'Period', defaultValue: 14 }];
    }
  }

  const parameterFields = $derived(getParameterFields(data.indicatorType));
</script>

<Handle type="target" position={Position.Left} style={handleStyle} />

<div class="glass neon-border-purple" style="padding: 12px 16px; min-width: 170px; border-radius: var(--radius-md);">
  <div style="font-size: 11px; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px;">
    Indicator
  </div>

  <select
    class="nodrag"
    bind:value={data.indicatorType}
    style="
      width: 100%; padding: 6px 10px; border-radius: 6px; font-size: 12px;
      background: var(--bg-tertiary); border: 1px solid var(--border);
      color: var(--text-primary); outline: none; margin-bottom: 8px;
    "
  >
    {#each indicatorTypes as type}
      <option value={type}>{type}</option>
    {/each}
  </select>

  <div style="display: flex; flex-direction: column; gap: 6px;">
    {#each parameterFields as field (field.key)}
      <div style="display: flex; align-items: center; gap: 6px;">
        <label
          style="font-size: 11px; color: var(--text-secondary); min-width: 40px;"
          for="{id}-{field.key}"
        >
          {field.label}
        </label>
        <input
          id="{id}-{field.key}"
          type="number"
          class="nodrag"
          bind:value={data[field.key as keyof typeof data]}
          placeholder={String(field.defaultValue)}
          style="
            flex: 1; padding: 4px 8px; border-radius: 6px; font-size: 12px;
            background: var(--bg-tertiary); border: 1px solid var(--border);
            color: var(--text-primary); outline: none; width: 60px;
          "
        />
      </div>
    {/each}
  </div>
</div>

<Handle type="source" position={Position.Right} style={handleStyle} />
