<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { cloneSourceFromCrop, type CloneFrame } from '../core/features/clone-frames';
import { detectSkillIcons, type SkillIconRect } from '../core/features/skill-icon-scan';
const detected = ref<SkillIconRect[]>([]);
const props = defineProps<{ t: (key: string, vars?: Record<string, string | number>) => string }>();
const frames = defineModel<CloneFrame[]>({ default: () => [] });
const api = window.marketRitual, image = ref(''), busy = ref(false), error = ref(''), seconds = ref(3);
const area = ref({ left: 0, top: 0, width: 1, height: 1, aspect: 1 });
const size = ref({ width: 1, height: 1 }), first = ref<{ x: number; y: number }>();
let live = true, stopProgress: (() => void) | undefined;
async function capture() {
  if (busy.value) return; busy.value = true; seconds.value = 3; error.value = ''; first.value = undefined;
  try {
    const result = await api.captureCloneFrameSource?.(); if (!live || !result) return;
    const bitmap = new Image(); bitmap.src = result.image; await bitmap.decode();
    if (live) { size.value = { width: bitmap.naturalWidth, height: bitmap.naturalHeight }; image.value = result.image; area.value = result.area;
      const canvas=document.createElement('canvas');canvas.width=bitmap.naturalWidth;canvas.height=bitmap.naturalHeight;
      const context=canvas.getContext('2d',{willReadFrequently:true});
      if(context){context.drawImage(bitmap,0,0);detected.value=detectSkillIcons(context.getImageData(0,0,canvas.width,canvas.height));} else detected.value=[]; }
  } catch { if (live) error.value = props.t('cloneFrames.captureFailed'); }
  finally { if (live) busy.value = false; }
}
function select(event: MouseEvent) {
  if (frames.value.length >= 8) return;
  const box = (event.currentTarget as SVGSVGElement).getBoundingClientRect();
  const point = { x: Math.max(0, Math.min(1, (event.clientX - box.left) / box.width)), y: Math.max(0, Math.min(1, (event.clientY - box.top) / box.height)) };
  if (!first.value) { first.value = point; return; }
  const a = first.value; first.value = undefined;
  const rect = { x: Math.min(a.x, point.x), y: Math.min(a.y, point.y), width: Math.abs(a.x - point.x), height: Math.abs(a.y - point.y), aspect: area.value.aspect };
  if (rect.width * size.value.width < 4 || rect.height * size.value.height < 4) return;
  addIcon(rect);
}
function addIcon(rect:SkillIconRect) {
  if(frames.value.length>=8)return;
  const source = cloneSourceFromCrop(area.value, rect);
  if(frames.value.some(f=>Math.abs(f.source.x-source.x)<source.width*.5&&Math.abs(f.source.y-source.y)<source.height*.5))return;
  frames.value = [...frames.value, { id: crypto.randomUUID(), name: props.t('cloneFrames.frame', { n: frames.value.length + 1 }), enabled: true, source, target: { x: .4, y: .4 }, scale: 2, opacity: 1 }];
}
onMounted(() => { const stop = api.onCaptureProgress?.(state => { if (busy.value && state.kind === 'clone-frames' && state.seconds) seconds.value = state.seconds; }); if (typeof stop === 'function') stopProgress = stop; });
onBeforeUnmount(() => { live = false; stopProgress?.(); if (busy.value) void api.cancelToolCapture?.(); });
</script>

<template>
  <div class="clone-settings">
    <p class="status">{{ t('cloneFrames.help') }}</p>
    <button :disabled="busy || frames.length >= 8" @click="capture">{{ busy ? t('cloneFrames.countdown', { seconds }) : t('cloneFrames.capture') }}</button>
    <p v-if="error" class="status warn" role="alert">{{ error }}</p>
    <template v-if="image">
      <p class="status">{{ t('cloneFrames.detected', { n: detected.length }) }}</p>
      <button v-if="detected.length" :disabled="frames.length>=8" @click="detected.forEach(addIcon)">{{ t('cloneFrames.addDetected') }}</button>
      <p class="status">{{ t(first ? 'cloneFrames.secondCorner' : 'cloneFrames.firstCorner') }}</p>
      <svg class="clone-source-preview" :width="size.width" :height="size.height" :viewBox="`0 0 ${size.width} ${size.height}`" @click="select">
        <image :href="image" :width="size.width" :height="size.height" />
        <rect v-for="frame in frames" :key="frame.id" :x="(frame.source.x-area.left)/area.width*size.width" :y="(frame.source.y-area.top)/area.height*size.height" :width="frame.source.width/area.width*size.width" :height="frame.source.height/area.height*size.height" fill="#d9bc4e18" stroke="#e6c45f" stroke-width="2" />
        <rect v-for="(icon,i) in detected" :key="`detected-${i}`" class="detected-icon" :x="icon.x*size.width" :y="icon.y*size.height" :width="icon.width*size.width" :height="icon.height*size.height" fill="#55da7518" stroke="#55da75" stroke-width="2" @click.stop="addIcon(icon)"><title>{{ t('cloneFrames.addIcon') }}</title></rect>
        <circle v-if="first" :cx="first.x*size.width" :cy="first.y*size.height" r="4" fill="#e6c45f" />
      </svg>
    </template>
    <fieldset v-for="(frame,index) in frames" :key="frame.id" class="clone-frame-fields">
      <legend>{{ frame.name }}</legend>
      <label class="check"><input v-model="frame.enabled" type="checkbox" />{{ t('cloneFrames.enabled') }}</label>
      <label>{{ t('cloneFrames.name') }}<input v-model="frame.name" maxlength="80" /></label>
      <div class="grid4">
        <label>{{ t('cloneFrames.x') }}<input :value="Math.round(frame.target.x*100)" type="number" min="0" max="100" @input="frame.target.x=Math.max(0,Math.min(100,Number(($event.target as HTMLInputElement).value)))/100" /></label>
        <label>{{ t('cloneFrames.y') }}<input :value="Math.round(frame.target.y*100)" type="number" min="0" max="100" @input="frame.target.y=Math.max(0,Math.min(100,Number(($event.target as HTMLInputElement).value)))/100" /></label>
        <label>{{ t('cloneFrames.scale') }}<input v-model.number="frame.scale" type="number" min="1" max="6" step=".25" /></label>
        <label>{{ t('cloneFrames.opacity') }}<input v-model.number="frame.opacity" type="range" min=".2" max="1" step=".05" /></label>
      </div>
      <button @click="frames=frames.filter((_,i)=>i!==index)">{{ t('cloneFrames.remove') }}</button>
    </fieldset>
    <p class="status">{{ t('cloneFrames.note') }}</p>
  </div>
</template>

<style scoped>
.clone-settings { display:grid; gap:8px; }
.clone-source-preview { display:block; width:100%; height:auto; cursor:crosshair; border:1px solid #77613a; }
.clone-source-preview image,.clone-source-preview rect,.clone-source-preview circle { pointer-events:none; }
.clone-source-preview .detected-icon { pointer-events:all; cursor:pointer; }
.clone-frame-fields { border:1px solid var(--panel-border,#77613a); border-radius:4px; display:grid; gap:6px; }
</style>
