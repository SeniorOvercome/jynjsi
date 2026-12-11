<script setup lang="ts">
import { computed } from 'vue';
import { defaultPriceMarker, type PriceMarkerAppearance } from '../shared/price-marker';
const props = defineProps<{ appearance?: PriceMarkerAppearance }>();
const shape = computed(() => props.appearance?.shape ?? defaultPriceMarker.shape);
const animation = computed(() => props.appearance?.animation ?? 'none');
const contour = computed(() => shape.value === 'circle'
  ? 'M12 2 A10 10 0 1 1 12 22 A10 10 0 1 1 12 2'
  : shape.value === 'diamond' ? 'M12 2 L22 12 L12 22 L2 12 Z'
  : 'M5 2 H19 Q22 2 22 5 V19 Q22 22 19 22 H5 Q2 22 2 19 V5 Q2 2 5 2 Z');
</script>

<template>
  <span class="price-marker-symbol" :class="['marker-' + shape, 'marker-animation-' + animation]" :style="{ '--marker-color': appearance?.color ?? defaultPriceMarker.color }" aria-hidden="true">
    <svg v-if="animation === 'orbit'" class="marker-orbit" viewBox="0 0 24 24">
      <path class="marker-orbit-tail" :d="contour" pathLength="100" />
      <path class="marker-orbit-head" :d="contour" pathLength="100" />
    </svg>
  </span>
</template>

<style scoped>
.price-marker-symbol { position: relative; display: inline-block; width: 24px; height: 24px; flex: 0 0 24px; pointer-events: none; }
.price-marker-symbol::before { content: ''; position: absolute; inset: 0; border: 2px solid var(--marker-color); border-radius: 4px; background: transparent; box-shadow: inset 0 0 0 1px #000b, 0 0 0 1px #000b, 0 0 8px var(--marker-color); }
.marker-circle::before { border-radius: 50%; }
.marker-diamond::before { inset: 3px; border-radius: 2px; transform: rotate(45deg); }
.marker-animation-blink::before { animation: marker-blink 1.2s steps(1, end) infinite; }
.marker-animation-pulse::before { background: var(--marker-color); animation: marker-pulse 2.2s ease-in-out infinite; }
.marker-animation-orbit::before { opacity: .3; }
.marker-orbit { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.marker-orbit path { fill: none; stroke: var(--marker-color); stroke-linecap: round; }
.marker-orbit-tail { stroke-width: 3; stroke-dasharray: 24 76; opacity: .4; filter: blur(1px); animation: marker-orbit-tail 1.8s linear infinite; }
.marker-orbit-head { stroke-width: 2; stroke-dasharray: 6 94; filter: drop-shadow(0 0 3px var(--marker-color)); animation: marker-orbit-head 1.8s linear infinite; }
@keyframes marker-blink { 0%, 100% { opacity: 1; } 50% { opacity: .15; } }
@keyframes marker-pulse { 0%, 100% { opacity: .3; background: transparent; } 50% { opacity: .9; background: color-mix(in srgb, var(--marker-color) 28%, transparent); } }
@keyframes marker-orbit-tail { from { stroke-dashoffset: 0; } to { stroke-dashoffset: -100; } }
@keyframes marker-orbit-head { from { stroke-dashoffset: -18; } to { stroke-dashoffset: -118; } }
</style>
