<script lang="ts">
  import { BaseEdge, getBezierPath } from '@xyflow/svelte';

  interface Props {
    id: string;
    sourceX: number;
    sourceY: number;
    targetX: number;
    targetY: number;
    sourcePosition: any;
    targetPosition: any;
    style?: string;
    markerEnd?: string;
  }

  let {
    id,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    style = '',
    markerEnd,
  }: Props = $props();

  const edgePath = $derived(
    getBezierPath({
      sourceX,
      sourceY,
      targetX,
      targetY,
      sourcePosition,
      targetPosition,
    })
  );

  const filterId = $derived(`neon-glow-${id}`);
</script>

<svg style="overflow: visible;">
  <defs>
    <filter id={filterId} x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur" />
      <feFlood flood-color="var(--accent-blue)" flood-opacity="0.6" result="color" />
      <feComposite in="color" in2="blur" operator="in" result="glow" />
      <feMerge>
        <feMergeNode in="glow" />
        <feMergeNode in="glow" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>
</svg>

<BaseEdge
  path={edgePath[0]}
  {style}
  {markerEnd}
/>

<svg style="overflow: visible;">
  <path
    d={edgePath[0]}
    fill="none"
    stroke="rgba(59, 130, 246, 0.15)"
    stroke-width="8"
    filter="url(#{filterId})"
  />
  <circle r="3" fill="var(--accent-blue)">
    <animateMotion dur="2s" repeatCount="indefinite" path={edgePath[0]} />
  </circle>
  <circle r="3" fill="var(--accent-blue)" opacity="0.4">
    <animateMotion dur="2s" repeatCount="indefinite" path={edgePath[0]} begin="1s" />
  </circle>
</svg>
