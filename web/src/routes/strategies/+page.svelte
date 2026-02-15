<script lang="ts">
  import {
    SvelteFlow,
    Controls,
    MiniMap,
    Background,
    BackgroundVariant,
    type Node,
    type Edge,
    type NodeTypes,
    type EdgeTypes,
  } from '@xyflow/svelte';
  import '@xyflow/svelte/dist/style.css';

  import ExchangeNode from '$lib/components/nodes/ExchangeNode.svelte';
  import IndicatorNode from '$lib/components/nodes/IndicatorNode.svelte';
  import SignalNode from '$lib/components/nodes/SignalNode.svelte';
  import FilterNode from '$lib/components/nodes/FilterNode.svelte';
  import RiskNode from '$lib/components/nodes/RiskNode.svelte';
  import OrderNode from '$lib/components/nodes/OrderNode.svelte';
  import NeonEdge from '$lib/components/nodes/NeonEdge.svelte';
  import {
    STRATEGY_TEMPLATES,
    loadTemplate,
    saveStrategyToLocal,
    loadSavedStrategies,
    strategyNodes,
    strategyEdges,
  } from '$lib/stores/strategies.js';

  const nodeTypes: NodeTypes = {
    exchange: ExchangeNode as any,
    indicator: IndicatorNode as any,
    signal: SignalNode as any,
    filter: FilterNode as any,
    risk: RiskNode as any,
    order: OrderNode as any,
  };

  const edgeTypes: EdgeTypes = {
    neon: NeonEdge as any,
  };

  let nodes = $state.raw<Node[]>([]);
  let edges = $state.raw<Edge[]>([]);
  let showTemplates = $state(false);
  let showSaveModal = $state(false);
  let saveName = $state('');
  let nodeIdCounter = $state(1);

  // Sync store to local reactive state
  $effect(() => {
    const unsubNodes = strategyNodes.subscribe((n) => {
      nodes = n;
      nodeIdCounter = n.length + 1;
    });
    const unsubEdges = strategyEdges.subscribe((e) => {
      edges = e;
    });
    return () => {
      unsubNodes();
      unsubEdges();
    };
  });

  // Push local changes back to store
  function handleNodesChange(updatedNodes: Node[]): void {
    nodes = updatedNodes;
    strategyNodes.set(updatedNodes);
  }

  function handleEdgesChange(updatedEdges: Edge[]): void {
    edges = updatedEdges;
    strategyEdges.set(updatedEdges);
  }

  function generateId(type: string): string {
    const id = `${type}-${nodeIdCounter}`;
    nodeIdCounter += 1;
    return id;
  }

  function addNode(type: string): void {
    const id = generateId(type);
    const offsetX = 100 + Math.random() * 200;
    const offsetY = 100 + Math.random() * 200;

    let data: Record<string, any>;
    switch (type) {
      case 'exchange':
        data = { exchangeType: 'Binance', securityName: '' };
        break;
      case 'indicator':
        data = { indicatorType: 'SMA', period: 14 };
        break;
      case 'signal':
        data = { condition: 'crosses_above', threshold: 0 };
        break;
      case 'filter':
        data = { filterType: 'volume_min', value: '' };
        break;
      case 'risk':
        data = { stopLossPercent: 2, takeProfitPercent: 4, maxPositionSize: 10 };
        break;
      case 'order':
        data = { orderType: 'Market' };
        break;
      default:
        data = {};
    }

    const newNode: Node = {
      id,
      type,
      position: { x: offsetX, y: offsetY },
      data,
    };

    const updated = [...nodes, newNode];
    nodes = updated;
    strategyNodes.set(updated);
  }

  function handleSelectTemplate(index: number): void {
    loadTemplate(STRATEGY_TEMPLATES[index]);
    showTemplates = false;
  }

  function handleSave(): void {
    if (!saveName.trim()) return;
    saveStrategyToLocal(saveName.trim());
    showSaveModal = false;
    saveName = '';
  }

  function handleDeploy(): void {
    alert('Strategy deployment will connect to the OsEngine bot runner. Configure your server connection in Settings first.');
  }

  const nodeTypeButtons = [
    { type: 'exchange', label: 'Exchange', color: 'var(--accent-blue)' },
    { type: 'indicator', label: 'Indicator', color: 'var(--accent-purple)' },
    { type: 'signal', label: 'Signal', color: 'var(--accent-green)' },
    { type: 'filter', label: 'Filter', color: 'var(--accent-yellow)' },
    { type: 'risk', label: 'Risk', color: 'var(--accent-yellow)' },
    { type: 'order', label: 'Order', color: 'var(--accent-cyan)' },
  ];
</script>

<div style="display: flex; flex-direction: column; height: calc(100vh - 120px); margin: -24px; position: relative;">
  <!-- Toolbar -->
  <div
    class="glass-strong"
    style="
      display: flex; align-items: center; gap: 8px;
      padding: 10px 16px;
      border-bottom: 1px solid var(--border);
      z-index: 10; flex-wrap: wrap;
    "
  >
    <!-- Node type buttons -->
    {#each nodeTypeButtons as btn (btn.type)}
      <button
        onclick={() => addNode(btn.type)}
        class="glow-hover"
        style="
          padding: 6px 14px; border-radius: 8px; font-size: 12px; font-weight: 500;
          background: rgba(255,255,255,0.04);
          border: 1px solid {btn.color}33;
          color: {btn.color};
          cursor: pointer;
          transition: all 200ms;
        "
      >
        + {btn.label}
      </button>
    {/each}

    <div style="flex: 1;"></div>

    <!-- Templates -->
    <div style="position: relative;">
      <button
        onclick={() => showTemplates = !showTemplates}
        style="
          padding: 6px 14px; border-radius: 8px; font-size: 12px; font-weight: 500;
          background: rgba(168, 85, 247, 0.1);
          border: 1px solid rgba(168, 85, 247, 0.3);
          color: var(--accent-purple); cursor: pointer;
        "
      >
        Templates
      </button>

      {#if showTemplates}
        <div
          class="glass-strong"
          style="
            position: absolute; right: 0; top: 40px;
            min-width: 260px; border-radius: var(--radius-md);
            border: 1px solid var(--border); z-index: 50;
            padding: 8px;
          "
        >
          {#each STRATEGY_TEMPLATES as tpl, i}
            <button
              onclick={() => handleSelectTemplate(i)}
              style="
                display: block; width: 100%; text-align: left;
                padding: 10px 12px; border-radius: 8px; border: none;
                background: transparent; cursor: pointer; color: var(--text-primary);
                transition: background 150ms;
              "
              onmouseenter={(e) => e.currentTarget.style.background = 'rgba(59,130,246,0.1)'}
              onmouseleave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              <div style="font-size: 13px; font-weight: 600; margin-bottom: 2px;">
                {tpl.name}
              </div>
              <div style="font-size: 11px; color: var(--text-secondary);">
                {tpl.description}
              </div>
            </button>
          {/each}
        </div>
      {/if}
    </div>

    <!-- Save -->
    <button
      onclick={() => showSaveModal = true}
      style="
        padding: 6px 14px; border-radius: 8px; font-size: 12px; font-weight: 500;
        background: rgba(0, 229, 160, 0.1);
        border: 1px solid rgba(0, 229, 160, 0.3);
        color: var(--accent-green); cursor: pointer;
      "
    >
      Save
    </button>

    <!-- Deploy -->
    <button
      onclick={handleDeploy}
      class="glow-hover"
      style="
        padding: 6px 14px; border-radius: 8px; font-size: 12px; font-weight: 600;
        background: var(--gradient-blue);
        border: none; color: white; cursor: pointer;
        box-shadow: 0 0 12px var(--neon-blue);
      "
    >
      Deploy as Bot
    </button>
  </div>

  <!-- Flow Canvas -->
  <div style="flex: 1; position: relative;">
    <SvelteFlow
      {nodeTypes}
      {edgeTypes}
      bind:nodes
      bind:edges
      fitView
      defaultEdgeOptions={{ type: 'neon', animated: false }}
      onnodeschange={(changes) => handleNodesChange(nodes)}
      onedgeschange={(changes) => handleEdgesChange(edges)}
    >
      <Background variant={BackgroundVariant.Dots} gap={24} size={1} />
      <Controls />
      <MiniMap
        style="background: var(--bg-secondary); border: 1px solid var(--border); border-radius: 12px;"
      />
    </SvelteFlow>
  </div>
</div>

<!-- Close templates dropdown on outside click -->
{#if showTemplates}
  <button
    onclick={() => showTemplates = false}
    style="position: fixed; inset: 0; z-index: 5; background: transparent; border: none; cursor: default;"
    aria-label="Close templates menu"
  ></button>
{/if}

<!-- Save Modal -->
{#if showSaveModal}
  <div
    style="
      position: fixed; inset: 0; z-index: 100;
      display: flex; align-items: center; justify-content: center;
      background: rgba(0,0,0,0.6);
    "
  >
    <div
      class="glass-strong"
      style="
        width: 100%; max-width: 400px; padding: 24px;
        border-radius: var(--radius-lg);
        border: 1px solid var(--border);
      "
    >
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px;">
        <h2 style="font-size: 16px; font-weight: 600; margin: 0;">Save Strategy</h2>
        <button
          onclick={() => showSaveModal = false}
          style="
            background: none; border: none; cursor: pointer;
            color: var(--text-secondary); font-size: 18px; padding: 4px;
          "
        >
          x
        </button>
      </div>

      <input
        type="text"
        class="nodrag"
        bind:value={saveName}
        placeholder="Strategy name..."
        style="
          width: 100%; padding: 10px 14px; border-radius: 8px; font-size: 14px;
          background: var(--bg-tertiary); border: 1px solid var(--border);
          color: var(--text-primary); outline: none; margin-bottom: 16px;
          box-sizing: border-box;
        "
        onkeydown={(e) => { if (e.key === 'Enter') handleSave(); }}
      />

      <div style="display: flex; gap: 8px; justify-content: flex-end;">
        <button
          onclick={() => showSaveModal = false}
          style="
            padding: 8px 16px; border-radius: 8px; font-size: 13px;
            background: var(--bg-tertiary); border: 1px solid var(--border);
            color: var(--text-secondary); cursor: pointer;
          "
        >
          Cancel
        </button>
        <button
          onclick={handleSave}
          disabled={!saveName.trim()}
          style="
            padding: 8px 16px; border-radius: 8px; font-size: 13px; font-weight: 500;
            background: var(--accent-green); border: none;
            color: #06080f; cursor: pointer;
            opacity: {saveName.trim() ? 1 : 0.5};
          "
        >
          Save
        </button>
      </div>
    </div>
  </div>
{/if}

<style>
  :global(.svelte-flow__node) {
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
    padding: 0 !important;
  }
</style>
