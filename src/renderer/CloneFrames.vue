<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { cloneFrameLayout, type CloneFrame, type CloneFrameImage } from '../core/features/clone-frames';
const props = defineProps<{ frames: CloneFrame[]; foreground: boolean; viewport: { width: number; height: number } }>();
const images = ref<CloneFrameImage[]>([]);
let generation = 0, timer: ReturnType<typeof setTimeout> | undefined;
const signature = computed(() => JSON.stringify([props.frames, props.viewport, props.foreground]));
const visible = computed(() => props.frames.filter(f => f.enabled).flatMap(f => {
  const image = images.value.find(image => image.id === f.id), layout = cloneFrameLayout(f, props.frames, props.viewport);
  return image && !layout.overlap ? [{ frame: f, image, layout }] : [];
}));
watch(signature, () => {
  const current = ++generation; clearTimeout(timer); images.value = [];
  if (!props.foreground || !props.frames.some(f => f.enabled) || !window.marketRitual.readCloneFrames) return;
  const poll = async () => {
    try { const result = await window.marketRitual.readCloneFrames!(); if (current === generation) images.value = result; }
    catch { if (current === generation) images.value = []; }
    if (current === generation) timer = setTimeout(poll, 100);
  };
  void poll();
}, { immediate: true });
onBeforeUnmount(() => { generation++; clearTimeout(timer); });
</script>

<template>
  <div v-if="foreground" class="clone-frames" aria-hidden="true">
    <img v-for="item in visible" :key="item.frame.id" :src="item.image.image" alt="" draggable="false" :style="{left:item.layout.x+'px',top:item.layout.y+'px',width:item.layout.width+'px',height:item.layout.height+'px',opacity:item.frame.opacity}" />
  </div>
</template>

<style scoped>
.clone-frames { position:absolute; inset:0; pointer-events:none; z-index:5; }
.clone-frames img { position:absolute; pointer-events:none; object-fit:fill; border-radius:3px; box-shadow:0 0 0 1px #bda56a66,0 2px 8px #0006; }
</style>
