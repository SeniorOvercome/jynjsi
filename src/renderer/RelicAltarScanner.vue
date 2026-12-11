<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import { altarCellFeature, findRelicAltar, scanRelicAltar, validAltarRect,
  type AltarSample, type RelicAltarProfile } from '../core/features/relic-altar-scan';
import type { Rect } from '../shared/types';

const props = defineProps<{ blocked?: number[]; profile?: RelicAltarProfile; t: (key: string, vars?: Record<string, string | number>) => string }>();
const emit = defineEmits<{ apply: [value: { blocked: number[]; profile?: RelicAltarProfile }] }>();
const api = window.marketRitual;
const image = ref(''), frame = shallowRef<ImageData>(), region = ref<Rect>();
type ReviewedCell = { index: number; closed: boolean };
const mode = ref<'manual' | 'image'>('manual'), dirty = ref(false);
const manualCells = () => Array.from({ length: 20 }, (_, index) => ({ index, closed: (props.blocked ?? []).includes(index) }));
const cells = ref<ReviewedCell[]>(manualCells()), selected = ref<number>(), samples = ref<AltarSample[]>([]);
const busy = ref(false), selecting = ref(false), first = ref<{ x: number; y: number }>(), status = ref('');
const seconds = ref(3);
const preview = ref<SVGSVGElement>(), corrections = new Map<number, boolean>();
let generation = 0, active = true;
const closedCount = computed(() => cells.value.filter(cell => cell.closed).length);
const canApply = computed(() => !busy.value && cells.value.length === 20 && (mode.value === 'manual'
  || !selecting.value && frame.value && region.value && validAltarRect(frame.value, region.value)));
watch(() => props.blocked, () => { if (mode.value === 'manual' && !dirty.value) cells.value = manualCells(); }, { deep: true });
let stopProgress: (() => void) | undefined;
onMounted(() => {
  const stop = api?.onCaptureProgress?.(state => {
    if (!busy.value || state.kind !== 'relic-altar') return;
    if (state.phase === 'countdown' && Number.isFinite(state.seconds)) seconds.value = state.seconds!;
    status.value = 'relicAltar.progress.' + state.phase;
  });
  if (typeof stop === 'function') stopProgress = stop;
});
const previewBox = computed(() => region.value && !selecting.value
  ? `${region.value.x} ${region.value.y} ${region.value.width} ${region.value.height}`
  : `0 0 ${frame.value?.width ?? 1} ${frame.value?.height ?? 1}`);

function cancel() {
  generation++; busy.value = false; status.value = 'relicAltar.progress.cancelled';
  void api?.cancelToolCapture?.();
}
onBeforeUnmount(() => { active = false; generation++; stopProgress?.(); if (busy.value) void api?.cancelToolCapture?.(); });

function recognize() {
  if (!frame.value || !region.value || !validAltarRect(frame.value, region.value)) {
    cells.value = []; status.value = 'relicAltar.regionError'; return;
  }
  const recognized = scanRelicAltar(frame.value, region.value, samples.value);
  cells.value = recognized.map(cell => ({ index: cell.index, closed: corrections.get(cell.index) ?? (cell.kind !== 'open') }));
  status.value = 'relicAltar.review';
}

function startManual() {
  if (busy.value) return;
  mode.value = 'manual'; dirty.value = false; selecting.value = false; selected.value = undefined;
  cells.value = manualCells(); corrections.clear(); status.value = '';
}

async function capture() {
  if (busy.value || !api?.captureTrialScreen) return;
  const request = ++generation; mode.value = 'image'; busy.value = true; seconds.value = 3; status.value = 'relicAltar.progress.countdown';
  try {
    const source = await api.captureTrialScreen(undefined, 'relic-altar');
    if (!active || request !== generation) return;
    if (source === '') { status.value = 'relicAltar.progress.cancelled'; return; }
    if (!source) throw Error('Capture failed');
    const bitmap = new Image(); bitmap.src = source; await bitmap.decode();
    if (!active || request !== generation) return;
    if (!bitmap.naturalWidth || !bitmap.naturalHeight || bitmap.naturalWidth * bitmap.naturalHeight > 8_000_000) throw Error('Invalid image');
    const canvas = document.createElement('canvas'); canvas.width = bitmap.naturalWidth; canvas.height = bitmap.naturalHeight;
    const context = canvas.getContext('2d'); if (!context) throw Error('Canvas unavailable');
    context.drawImage(bitmap, 0, 0);
    frame.value = context.getImageData(0, 0, canvas.width, canvas.height); image.value = source;
    samples.value = (props.profile?.samples ?? []).map(sample => ({ kind: sample.kind, feature: [...sample.feature] }));
    first.value = undefined; selected.value = undefined; cells.value = []; region.value = undefined; corrections.clear();
    {
      region.value = findRelicAltar(frame.value) ?? undefined;
      const saved = props.profile?.area;
      if (!region.value && saved && Math.abs(frame.value.width / frame.value.height / saved.aspect - 1) < .02) {
        const rect = { x: saved.left * frame.value.width, y: saved.top * frame.value.height, width: saved.width * frame.value.width, height: saved.height * frame.value.height };
        if (validAltarRect(frame.value, rect) && scanRelicAltar(frame.value, rect, samples.value).filter(cell => cell.kind === 'lock' || cell.kind === 'plug').length >= 3) region.value = rect;
      }
    }
    selecting.value = !region.value;
    if (region.value) recognize();
    else status.value = 'relicAltar.notFound';
  } catch { if (active && request === generation) status.value = 'relicAltar.progress.error'; }
  finally { if (active && request === generation) busy.value = false; }
}

function selectRegion() {
  if (busy.value) return;
  selecting.value = true; region.value = undefined; cells.value = []; first.value = undefined; selected.value = undefined;
  corrections.clear(); status.value = 'relicAltar.selectRegion';
}
function point(event: PointerEvent) {
  if (!selecting.value || busy.value || !frame.value || !preview.value) return;
  const bounds = preview.value.getBoundingClientRect(); if (!bounds.width || !bounds.height) return;
  const value = { x: Math.max(0, Math.min(frame.value.width, (event.clientX - bounds.left) * frame.value.width / bounds.width)),
    y: Math.max(0, Math.min(frame.value.height, (event.clientY - bounds.top) * frame.value.height / bounds.height)) };
  if (!first.value) { first.value = value; return; }
  const rect = { x: Math.min(first.value.x, value.x), y: Math.min(first.value.y, value.y), width: Math.abs(value.x - first.value.x), height: Math.abs(value.y - first.value.y) };
  first.value = undefined;
  if (!validAltarRect(frame.value, rect)) { status.value = 'relicAltar.regionError'; return; }
  region.value = rect; selecting.value = false; recognize();
}
function adjust() { corrections.clear(); recognize(); }
function toggleCell(index: number) {
  if (busy.value) return;
  const cell = cells.value.find(cell => cell.index === index); if (!cell) return;
  selected.value = index;
  dirty.value = true;
  const closed = !cell.closed;
  corrections.set(index, closed);
  cells.value = cells.value.map(cell => cell.index === index ? { ...cell, closed } : cell);
}
function learn() {
  if (!frame.value || !region.value || selected.value === undefined || !corrections.has(selected.value) || busy.value) return;
  const feature = altarCellFeature(frame.value, region.value, selected.value); if (!feature) return;
  const cell = cells.value.find(cell => cell.index === selected.value); if (!cell) return;
  const detected = scanRelicAltar(frame.value, region.value).find(cell => cell.index === selected.value)?.kind;
  samples.value = [...samples.value.slice(-11), { kind: cell.closed ? detected === 'plug' ? 'plug' : 'lock' : 'open', feature }]; recognize();
}
function clearSamples() { samples.value = []; recognize(); }
function apply() {
  if (!canApply.value) return;
  const blocked = cells.value.filter(cell => cell.closed).map(cell => cell.index);
  if (mode.value === 'manual') { emit('apply', { blocked }); status.value = 'relicAltar.manualApplied'; dirty.value = false; return; }
  if (!frame.value || !region.value) return;
  const { x, y, width, height } = region.value, frameWidth = frame.value.width, frameHeight = frame.value.height;
  emit('apply', { blocked,
    profile: { area: { left: x / frameWidth, top: y / frameHeight, width: width / frameWidth, height: height / frameHeight, aspect: frameWidth / frameHeight },
      samples: samples.value.map(sample => ({ kind: sample.kind, feature: [...sample.feature] })) } });
  status.value = 'relicAltar.applied';
}
</script>

<template>
  <details class="settings-group relic-altar-scanner">
    <summary>{{ t('relicAltar.title') }}</summary>
    <div class="settings-group-body">
      <p>{{ t('relicAltar.help') }}</p>
      <div class="altar-actions">
        <button v-if="api?.captureTrialScreen" type="button" :disabled="busy" @click="capture">{{ t('relicAltar.auto') }}</button>
        <button type="button" :disabled="busy" :aria-pressed="mode === 'manual'" @click="startManual">{{ t('relicAltar.manual') }}</button>
        <button v-if="busy" type="button" @click="cancel">{{ t('capture.cancel') }}</button>
      </div>
      <p v-if="status" role="status">{{ t(status, { seconds }) }}</p>
      <template v-if="mode === 'manual'">
        <p>{{ t('relicAltar.manualHint') }}</p>
        <div class="altar-manual-grid">
          <button v-for="cell in cells" :key="cell.index" type="button" :disabled="busy" :aria-pressed="cell.closed" :aria-label="`${t('relicPack.cell')} ${cell.index % 5 + 1}:${Math.floor(cell.index / 5) + 1} · ${t(cell.closed ? 'relicAltar.closed' : 'relicAltar.open')}`" @click="toggleCell(cell.index)">{{ cell.closed ? '×' : '·' }}</button>
        </div>
        <p>{{ t('relicAltar.summary', { open: 20 - closedCount, closed: closedCount }) }}</p>
        <button type="button" :disabled="!canApply" @click="apply">{{ t('relicAltar.apply') }}</button>
      </template>
      <template v-else-if="image && frame">
        <div class="altar-preview">
          <svg ref="preview" :viewBox="previewBox" @pointerdown="point">
            <image :href="image" :width="frame.width" :height="frame.height" />
            <circle v-if="first" :cx="first.x" :cy="first.y" r="5" fill="#e0bd64" />
            <g v-if="region && !selecting" class="altar-cells">
              <g v-for="cell in cells" :key="cell.index" @pointerdown.stop="toggleCell(cell.index)">
                <rect role="button" tabindex="0" :aria-pressed="cell.closed" :aria-label="`${t('relicPack.cell')} ${cell.index % 5 + 1}:${Math.floor(cell.index / 5) + 1} · ${t(cell.closed ? 'relicAltar.closed' : 'relicAltar.open')}`" @keydown.enter.prevent="toggleCell(cell.index)" @keydown.space.prevent="toggleCell(cell.index)" :x="region.x + cell.index % 5 * region.width / 5" :y="region.y + Math.floor(cell.index / 5) * region.height / 4" :width="region.width / 5" :height="region.height / 4"
                  :class="[cell.closed ? 'altar-closed' : 'altar-open', { selected: selected === cell.index }]" />
                <text :x="region.x + (cell.index % 5 + .84) * region.width / 5" :y="region.y + (Math.floor(cell.index / 5) + .18) * region.height / 4" :font-size="region.height / 20">{{ cell.closed ? '×' : '·' }}</text>
              </g>
            </g>
          </svg>
        </div>
        <button type="button" :disabled="busy" @click="selectRegion">{{ t('relicAltar.reselect') }}</button>
        <div v-if="region && !selecting" class="altar-review">
          <div class="altar-fields"><label v-for="field in (['x', 'y', 'width', 'height'] as const)" :key="field">{{ t('relicAltar.' + field) }}<input v-model.number="region[field]" :name="'altar-' + field" type="number" min="0" :disabled="busy" @change="adjust" /></label></div>
          <p>{{ t('relicAltar.summary', { open: 20 - closedCount, closed: closedCount }) }}</p>
          <div v-if="selected !== undefined" class="altar-actions">
            <span>{{ t('relicPack.cell') }} {{ selected % 5 + 1 }}:{{ Math.floor(selected / 5) + 1 }}</span>
            <button type="button" :disabled="busy || !corrections.has(selected)" @click="learn">{{ t('relicAltar.learn') }}</button>
          </div>
          <button v-if="samples.length" type="button" :disabled="busy" @click="clearSamples">{{ t('relicAltar.clearSamples') }}</button>
          <p>{{ t('relicAltar.reviewHint') }}</p>
          <button type="button" :disabled="!canApply" @click="apply">{{ t('relicAltar.apply') }}</button>
        </div>
      </template>
    </div>
  </details>
</template>

<style scoped>
.settings-group-body { display: grid; gap: 8px; padding: 8px; min-width: 0; }
p { margin: 0; }
.altar-actions, .altar-fields { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.altar-fields label { flex: 1 1 60px; min-width: 0; }
.altar-fields input { width: 100%; }
.altar-preview svg { display: block; width: 100%; height: auto; overflow: hidden; touch-action: none; }
.altar-cells rect { stroke: #70bd83; stroke-width: 1.5; vector-effect: non-scaling-stroke; fill: #70bd8312; cursor: pointer; }
.altar-cells .altar-closed { stroke: #df706b; fill: #df706b20; }
.altar-cells .selected { stroke: #fff; stroke-width: 3; }
.altar-cells text { text-anchor: middle; dominant-baseline: middle; fill: white; stroke: #000; paint-order: stroke; stroke-width: 1px; pointer-events: none; }
.altar-review { display: grid; gap: 8px; }
.altar-manual-grid { display: grid; grid-template-columns: repeat(5, 28px); gap: 2px; }
.altar-manual-grid button { width: 28px; height: 28px; padding: 2px; min-width: 0; border: 1px solid #70bd83; }
.altar-manual-grid button[aria-pressed="true"] { border-color: #df706b; background: #df706b20; }
</style>
