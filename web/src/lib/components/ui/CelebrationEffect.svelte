<script lang="ts">
  import { onMount, onDestroy } from 'svelte';

  interface Props {
    active?: boolean;
    duration?: number;
  }

  let { active = false, duration = 3000 }: Props = $props();

  let canvas: HTMLCanvasElement;
  let animFrame: number;
  let destroyed = false;

  interface ConfettiPiece {
    x: number; y: number; vx: number; vy: number;
    size: number; rotation: number; rotSpeed: number;
    color: string; alpha: number;
  }

  const colors = ['#3b82f6', '#00e5a0', '#a855f7', '#06b6d4', '#fbbf24', '#ff3366'];

  $effect(() => {
    if (!active || !canvas) return;
    launch();
  });

  function launch() {
    const ctx = canvas.getContext('2d')!;
    const w = canvas.width = window.innerWidth;
    const h = canvas.height = window.innerHeight;
    const pieces: ConfettiPiece[] = [];
    const startTime = Date.now();

    for (let i = 0; i < 120; i++) {
      pieces.push({
        x: w / 2 + (Math.random() - 0.5) * 200,
        y: h / 2,
        vx: (Math.random() - 0.5) * 15,
        vy: Math.random() * -18 - 5,
        size: Math.random() * 8 + 4,
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 10,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
      });
    }

    function animate() {
      if (destroyed) return;
      const elapsed = Date.now() - startTime;
      if (elapsed > duration) {
        ctx.clearRect(0, 0, w, h);
        return;
      }

      ctx.clearRect(0, 0, w, h);
      const fadeProgress = Math.max(0, (elapsed - duration * 0.6) / (duration * 0.4));

      for (const p of pieces) {
        p.vy += 0.3;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.99;
        p.rotation += p.rotSpeed;
        p.alpha = 1 - fadeProgress;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      }

      animFrame = requestAnimationFrame(animate);
    }

    animate();
  }

  onDestroy(() => {
    destroyed = true;
    if (animFrame) cancelAnimationFrame(animFrame);
  });
</script>

{#if active}
  <canvas
    bind:this={canvas}
    class="fixed inset-0 pointer-events-none"
    style="z-index: 200;"
  ></canvas>
{/if}
