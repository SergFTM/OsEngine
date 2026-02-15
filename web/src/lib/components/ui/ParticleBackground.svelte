<script lang="ts">
  import { onMount, onDestroy } from 'svelte';

  interface Props {
    particleCount?: number;
    color?: string;
    lineColor?: string;
    lineDistance?: number;
    speed?: number;
  }

  let { particleCount = 50, color = 'rgba(59,130,246,0.5)',
        lineColor = 'rgba(59,130,246,0.08)', lineDistance = 140, speed = 0.3 }: Props = $props();

  let canvas: HTMLCanvasElement;
  let animFrame: number;
  let destroyed = false;

  interface Particle {
    x: number; y: number; vx: number; vy: number; size: number;
  }

  onMount(() => {
    const ctx = canvas.getContext('2d')!;
    let particles: Particle[] = [];
    let w = 0, h = 0;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }

    function init() {
      resize();
      particles = [];
      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * speed,
          vy: (Math.random() - 0.5) * speed,
          size: Math.random() * 2 + 0.5,
        });
      }
    }

    function animate() {
      if (destroyed) return;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = w;
        if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h;
        if (p.y > h) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < lineDistance) {
            const alpha = 1 - dist / lineDistance;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = lineColor.replace('0.08', String((0.08 * alpha).toFixed(3)));
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      animFrame = requestAnimationFrame(animate);
    }

    init();
    animate();
    window.addEventListener('resize', resize);

    return () => {
      window.removeEventListener('resize', resize);
    };
  });

  onDestroy(() => {
    destroyed = true;
    if (animFrame) cancelAnimationFrame(animFrame);
  });
</script>

<canvas
  bind:this={canvas}
  class="fixed inset-0 pointer-events-none"
  style="z-index: 0; opacity: 0.6;"
></canvas>
