<script lang="ts">
  interface Props {
    type: string;
    size?: 'sm' | 'md' | 'lg';
  }

  let { type, size = 'md' }: Props = $props();

  const sizeMap = { sm: 32, md: 48, lg: 64 };
  const px = sizeMap[size];

  const brandColors: Record<string, string> = {
    Binance: '#F3BA2F', BinanceFutures: '#F3BA2F',
    OKX: '#FFFFFF', OKXFutures: '#FFFFFF',
    Bybit: '#F7A600', BybitFutures: '#F7A600',
    Kraken: '#5741D9', KrakenFutures: '#5741D9',
    KuCoin: '#23AF91', KuCoinFutures: '#23AF91',
    GateIo: '#2354E6', GateIoFutures: '#2354E6',
    BitGet: '#00F0FF', BitGetFutures: '#00F0FF',
    Mexc: '#1CE5BD', MexcFutures: '#1CE5BD',
    HTX: '#2B6CEC', HTXFutures: '#2B6CEC',
    Deribit: '#5AFF5A',
    BingX: '#2F54EB', BingXFutures: '#2F54EB',
    InteractiveBrokers: '#D81B3B',
    MoexAlgopack: '#FF5C00',
    Tinkoff: '#FFDD2D',
    Alor: '#3FBF3F',
    Tester: '#a855f7',
  };

  const brandGlow: Record<string, string> = {};
  for (const [k, v] of Object.entries(brandColors)) {
    brandGlow[k] = v.replace(')', ',0.3)').replace('#', 'rgba(');
  }

  function hexToRgba(hex: string, alpha: number): string {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  const color = $derived(brandColors[type] || '#3b82f6');
  const glow = $derived(hexToRgba(brandColors[type] || '#3b82f6', 0.3));
  const initial = $derived(type.charAt(0).toUpperCase());
</script>

<div
  class="flex items-center justify-center rounded-xl font-bold"
  style="width: {px}px; height: {px}px; font-size: {px * 0.4}px;
         background: {hexToRgba(color, 0.12)};
         border: 1px solid {hexToRgba(color, 0.25)};
         color: {color};
         box-shadow: 0 0 12px {glow};
         text-shadow: 0 0 8px {glow};"
>
  {initial}
</div>
