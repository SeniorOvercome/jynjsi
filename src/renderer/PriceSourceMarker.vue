<script setup lang="ts">
import { computed } from 'vue';
import type { GameWindowView, PriceCheckView } from '../shared/ipc';
import type { PriceMarkerAppearance } from '../shared/price-marker';
import PriceMarkerSymbol from './PriceMarkerSymbol.vue';

const props = defineProps<{ marker?: PriceCheckView['sourceMarker']; window?: GameWindowView; appearance?: PriceMarkerAppearance }>();
const visible = computed(() => {
  const { marker, window } = props;
  const bounds = window?.detected ?? window?.bounds;
  return marker && window?.foreground && !window.minimized && window.bounds
    && (!window.processId || window.processId === marker.processId)
    && bounds && Math.abs(bounds.width - marker.windowWidth) <= 1
    && Math.abs(bounds.height - marker.windowHeight) <= 1;
});
</script>

<template>
  <PriceMarkerSymbol v-if="visible && marker" class="price-source-marker" :appearance="appearance" :style="{ left: marker.x + 'px', top: marker.y + 'px' }" />
</template>

<style scoped>
.price-source-marker.price-marker-symbol {
  position: absolute;
  transform: translate(-50%, -50%);
  pointer-events: none;
}
</style>
