<script setup lang="ts">
import { campaignMarkerKinds, campaignMarkerSymbols } from '../core/features/campaign-markers';
defineProps<{ catalog: boolean; t: (key: string) => string }>();
const entries = [
  { key: 'point', symbol: '●', style: 'point' },
  { key: 'optionalPoint', symbol: '●', style: 'optional-point' },
  { key: 'order', symbol: '⚀→⚅', style: 'order' },
  { key: 'alternative', symbol: '◧', style: 'alternative' },
  { key: 'shared', symbol: '⚀⚁', style: 'shared' },
  { key: 'clue', symbol: '⌁', style: 'clue' },
  { key: 'boss', symbol: '☠', style: 'boss' },
  { key: 'optionalBoss', symbol: '☠', style: 'optional-boss' },
];
</script>
<template>
  <dl class="campaign-map-legend">
    <template v-if="catalog"><div v-for="entry in entries" :key="entry.key"><dt :class="entry.style" aria-hidden="true">{{entry.symbol}}</dt><dd>{{t('campaignMap.legend.'+entry.key)}}</dd></div></template>
    <template v-else><div v-for="kind in campaignMarkerKinds" :key="kind"><dt aria-hidden="true">{{campaignMarkerSymbols[kind]}}</dt><dd>{{t('campaignMarkers.'+kind)}}</dd></div></template>
  </dl>
</template>
<style scoped>
.campaign-map-legend{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:7px 12px;margin:9px 0 0}.campaign-map-legend>div{display:flex;align-items:center;gap:8px;min-width:0}.campaign-map-legend dt{flex:0 0 36px;min-height:23px;display:grid;place-items:center;box-sizing:border-box;font-size:18px;border:1px solid #d5cfba;border-radius:4px;color:#f2ecdc;background:#26102d}.campaign-map-legend dd{margin:0;font-size:12px;line-height:1.3}.campaign-map-legend .optional-point{background:#383838;color:#b8b8b8}.campaign-map-legend .order{font-size:15px}.campaign-map-legend .alternative,.campaign-map-legend .shared{color:#e5e94e;border-color:#cdd74b;background:linear-gradient(90deg,#4b450b 50%,#245335 50%)}.campaign-map-legend .clue{color:#73ed57;background:#0d1b0e;font-size:25px}.campaign-map-legend .boss{color:#e5d565}.campaign-map-legend .optional-boss{color:#b9b9b9}
</style>
