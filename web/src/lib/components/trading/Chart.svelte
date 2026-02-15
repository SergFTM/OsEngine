<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { createChart, CandlestickSeries, HistogramSeries, ColorType, type IChartApi, type ISeriesApi } from 'lightweight-charts';
  import type { Candle } from '$lib/stores/market.js';

  interface Props {
    candles: Candle[];
  }

  let { candles }: Props = $props();

  let chartContainer: HTMLDivElement;
  let chart: IChartApi | null = null;
  let candleSeries: ISeriesApi<'Candlestick'> | null = null;
  let volumeSeries: ISeriesApi<'Histogram'> | null = null;

  function initChart() {
    if (!chartContainer) return;

    chart = createChart(chartContainer, {
      layout: {
        background: { type: ColorType.Solid, color: '#0f1117' },
        textColor: '#8b8fa3',
      },
      grid: {
        vertLines: { color: '#1a1d29' },
        horzLines: { color: '#1a1d29' },
      },
      crosshair: {
        vertLine: { color: '#3b82f6', width: 1, style: 2 },
        horzLine: { color: '#3b82f6', width: 1, style: 2 },
      },
      rightPriceScale: {
        borderColor: '#2d3148',
      },
      timeScale: {
        borderColor: '#2d3148',
        timeVisible: true,
        secondsVisible: false,
      },
      width: chartContainer.clientWidth,
      height: chartContainer.clientHeight,
    });

    candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#00c896',
      downColor: '#ff4d6a',
      borderUpColor: '#00c896',
      borderDownColor: '#ff4d6a',
      wickUpColor: '#00c896',
      wickDownColor: '#ff4d6a',
    });

    volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: { type: 'volume' },
      priceScaleId: 'volume',
    });

    chart.priceScale('volume').applyOptions({
      scaleMargins: { top: 0.8, bottom: 0 },
    });

    updateData();
  }

  function updateData() {
    if (!candleSeries || !volumeSeries || candles.length === 0) return;

    const candleData = candles.map(c => ({
      time: c.time as any,
      open: c.open,
      high: c.high,
      low: c.low,
      close: c.close,
    }));

    const volumeData = candles.map(c => ({
      time: c.time as any,
      value: c.volume,
      color: c.close >= c.open ? 'rgba(0,200,150,0.3)' : 'rgba(255,77,106,0.3)',
    }));

    candleSeries.setData(candleData);
    volumeSeries.setData(volumeData);
    chart?.timeScale().fitContent();
  }

  function handleResize() {
    if (chart && chartContainer) {
      chart.applyOptions({
        width: chartContainer.clientWidth,
        height: chartContainer.clientHeight,
      });
    }
  }

  onMount(() => {
    initChart();
    window.addEventListener('resize', handleResize);
  });

  onDestroy(() => {
    window.removeEventListener('resize', handleResize);
    chart?.remove();
  });

  $effect(() => {
    candles;
    updateData();
  });
</script>

<div class="w-full h-full min-h-[300px]" bind:this={chartContainer}></div>
