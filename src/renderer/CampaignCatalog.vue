<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { catalogChildren, campaignCatalogAreaTitle, campaignCatalogChapter, type CampaignCatalog } from '../core/features/campaign-catalog';
import { documentMosaic } from '../core/features/campaign-map-document';
import type { CampaignMosaic } from '../core/features/campaign-mosaic';
import type { Lang } from '../shared/types';
import { catalogSelectionKey, rememberCatalogSelection, rememberedCatalogSelection } from './campaign-catalog-selection';
import CampaignMosaicPreview from './CampaignMosaicPreview.vue';

const props = defineProps<{ area?: string; language: Lang; t: (key: string, vars?: Record<string, string | number>) => string; settings?: boolean; transform?: Record<string, string>; opacity?: number; quiet?: boolean; compact?: boolean; pickerOpen?: boolean; information?: boolean; variantTarget?: HTMLElement }>();
const emit = defineEmits<{ areaChange: [id: string]; kindChange: [kind: 'image' | 'document' | null]; chosen: [] }>();
const api = window.marketRitual;
const catalog = ref<CampaignCatalog | null>(null), area = ref(props.area ?? ''), selected = ref('');
const chapter = ref(props.area ? campaignCatalogChapter(props.area) : '');
const image = ref(''), mosaic = ref<CampaignMosaic>(), busy = ref(false), error = ref('');
let live = true, request = 0, unsubscribe: (() => void) | undefined;
const areas = computed(() => [...new Set(catalog.value?.entries.map(e => e.areaId) ?? [])]);
const sourceLabel = computed(() => catalog.value?.source.includes('/Lailloken/Exile-UI') ? 'Exile-UI / Lailloken' : catalog.value?.source.includes('/Nicolayka/Exile-Compass') ? 'Exile Compass' : catalog.value?.source);
const title = (id: string) => campaignCatalogAreaTitle(id, props.language);
const chapters = computed(() => [...new Set(areas.value.map(campaignCatalogChapter))].sort((a,b) => a.localeCompare(b, undefined, { numeric: true })));
const chapterAreas = computed(() => areas.value.filter(id => campaignCatalogChapter(id) === chapter.value).sort((a,b) => a.localeCompare(b, undefined, { numeric: true })));
const chapterTitle = (value: string) => /^\d$/u.test(value) ? props.t('campaignRewards.act', { act: value }) : value.startsWith('interlude-') ? props.t('campaignCatalog.interlude', { n: value.slice(-1) }) : props.t('campaignCatalog.otherAreas');
const roots = computed(() => catalog.value ? catalogChildren(catalog.value, area.value) : []);
const selectionKey = computed(() => catalog.value ? catalogSelectionKey(catalog.value.source, catalog.value.revision, area.value) : '');
const displayKey = (key: string) => key.replaceAll('_', '.');
function choose(key: string) { selected.value = key; if (selectionKey.value) rememberCatalogSelection(selectionKey.value, key); }
const choices = computed(() => catalog.value ? catalogChildren(catalog.value, area.value, selected.value) : []);
const entry = computed(() => catalog.value?.entries.find(e => e.areaId === area.value && e.key === selected.value));
const ancestors = computed(() => selected.value.split('_').filter(Boolean).map((_, i, all) => all.slice(0, i + 1).join('_')).filter(key => catalog.value?.entries.some(entry => entry.areaId === area.value && entry.key === key)));
async function reload() {
  try { const result = await api.campaignCatalog?.(); if (live) { catalog.value = result ?? null; } }
  catch { if (live) error.value = props.t('campaignCatalog.loadFailed'); }
}
async function install(local = false) {
  if (busy.value) return; busy.value = true; error.value = '';
  try { const result = await api.installCampaignCatalog?.(local); if (live && result) { catalog.value = result; selected.value = ''; if (!areas.value.includes(area.value)) { area.value = ''; chapter.value = ''; } } }
  catch { if (live) error.value = props.t('campaignCatalog.updateFailed'); }
  finally { if (live) busy.value = false; }
}
watch(() => props.area, value => { area.value = value ?? ''; chapter.value = value ? campaignCatalogChapter(value) : ''; });
watch(chapter, value => { if (area.value && campaignCatalogChapter(area.value) !== value) area.value = ''; });
watch(area, value => { selected.value = ''; emit('areaChange', value); });
watch([catalog, area], () => {
  if (!props.compact || !catalog.value || !area.value) return;
  const remembered = rememberedCatalogSelection(selectionKey.value);
  if (remembered !== undefined && catalog.value.entries.some(entry => entry.areaId === area.value && entry.key === remembered)) selected.value = remembered;
  else if (roots.value.length === 1) selected.value = roots.value[0]!.key;
}, { flush: 'post' });
watch([area, selected], async () => {
  const version = ++request; image.value = ''; mosaic.value = undefined; error.value = ''; emit('kindChange', null);
  if (!selected.value) return;
  try {
    const result = await api.readCampaignCatalog?.(area.value, selected.value);
    if (!live || version !== request) return;
    image.value = result?.image ?? '';
    emit('kindChange', result?.document ? 'document' : result?.image ? 'image' : null);
    if (props.compact && (result?.image || result?.document)) emit('chosen');
    if (result?.document) mosaic.value = documentMosaic(result.document, area.value + ':' + selected.value);
  } catch { if (live && version === request) error.value = props.t('campaignCatalog.loadFailed'); }
});
onMounted(() => { void reload(); unsubscribe = api.onCampaignCatalogUpdated?.(() => { selected.value = ''; void reload(); }); });
onBeforeUnmount(() => { live = false; request++; unsubscribe?.(); });
</script>

<template>
  <div class="campaign-catalog" :class="{quiet,compact}">
    <div v-show="!compact || pickerOpen" class="catalog-controls">
      <template v-if="settings">
        <p>{{ t('campaignCatalog.help') }}</p>
        <div class="catalog-buttons"><button :disabled="busy" @click="install()">{{ t(busy ? 'campaignCatalog.updating' : 'campaignCatalog.update') }}</button><button :disabled="busy" @click="install(true)">{{ t('campaignCatalog.import') }}</button><button @click="api.openModule?.('campaignMap')">{{ t('campaignMap.open') }}</button></div>
      </template>
      <p v-if="!catalog">{{ t('campaignCatalog.empty') }}</p>
      <template v-else>
        <p v-if="!compact" class="catalog-attribution">{{ t('campaignCatalog.count', { zones: areas.length, images: catalog.entries.length, version: catalog.revision }) }} · {{ sourceLabel }}</p>
        <div class="catalog-location">
          <label>{{ t('campaignSamples.chapter') }}<select v-model="chapter" data-catalog-chapter :disabled="busy"><option value="">{{ t('campaignSamples.chooseChapter') }}</option><option v-for="value in chapters" :key="value" :value="value">{{ chapterTitle(value) }}</option></select></label>
          <label>{{ t('campaignSamples.locations') }}<select v-model="area" data-catalog-area :disabled="busy || !chapter"><option value="">{{ t('campaignSamples.choose') }}</option><option v-if="area && !chapterAreas.includes(area)" :value="area">{{ title(area) }}</option><option v-for="id in chapterAreas" :key="id" :value="id">{{ title(id) }}</option></select></label>
        </div>
      </template>
      <p v-if="error" class="status warn" role="alert">{{ error }}</p>
    </div>
    <div v-if="compact && information && !quiet" class="catalog-information" role="region" :aria-label="t('campaignMap.information')"><strong>{{ t('campaignMap.information') }}</strong><p v-if="catalog">{{ t('campaignCatalog.count', { zones: areas.length, images: catalog.entries.length, version: catalog.revision }) }} · {{ sourceLabel }}</p><p>{{ t('campaignCatalog.example') }}</p><p>{{ t('campaignMap.autoExplanation') }}</p></div>
    <p v-if="compact && catalog && !image && !mosaic && !selected && !pickerOpen" class="catalog-empty">{{ t('campaignMap.chooseHint') }}</p>
    <p v-if="compact && !catalog" class="catalog-empty">{{ t('campaignCatalog.empty') }}</p>
    <Teleport :to="variantTarget ?? 'body'" :disabled="!compact || !variantTarget">
    <div v-if="catalog && !quiet" class="catalog-variants" :class="{'catalog-side-variants':compact && !!variantTarget}">
        <button v-if="area && selected && (!compact || roots.length > 1 || choices.length || ancestors.length > 1)" class="catalog-reset" @click="choose('')" :title="t('campaignCatalog.all')" :aria-label="t('campaignCatalog.all')"><span aria-hidden="true">↩</span> {{ t('campaignCatalog.all') }}</button>
        <section v-if="ancestors.length && (!compact || roots.length > 1 || choices.length || ancestors.length > 1)" class="catalog-variant-group catalog-path-group" role="group" :aria-label="t('campaignCatalog.selectedPath')">
          <h3>{{ t('campaignCatalog.selectedPath') }}</h3>
          <div class="catalog-buttons catalog-trail"><button v-for="key in ancestors" :key="key" :data-catalog-path="key" :class="{selected: key === selected}" :aria-current="key === selected ? 'step' : undefined" @click="choose(key)" :title="t(key === selected ? 'campaignCatalog.currentVariant' : 'campaignCatalog.returnToVariant', {key: displayKey(key)})" :aria-label="t(key === selected ? 'campaignCatalog.currentVariant' : 'campaignCatalog.returnToVariant', {key: displayKey(key)})">{{ displayKey(key) }}</button></div>
        </section>
        <section v-if="choices.length" class="catalog-variant-group catalog-choices-group" role="group" :aria-label="t(selected ? 'campaignCatalog.nextVariants' : 'campaignCatalog.availableVariants')">
          <h3>{{ t(selected ? 'campaignCatalog.nextVariants' : 'campaignCatalog.availableVariants') }}</h3>
          <div class="catalog-buttons catalog-choices"><button v-for="choice in choices" :key="choice.key" :data-catalog-variant="choice.key" @click="choose(choice.key)" :title="t('campaignCatalog.openVariant', { key: displayKey(choice.key) })" :aria-label="t('campaignCatalog.openVariant', { key: displayKey(choice.key) })"><span v-if="compact && selected" aria-hidden="true">↳ </span>{{ compact ? displayKey(choice.key) : t('campaignCatalog.variant', { key: choice.title }) }}</button></div>
        </section>
        <p v-if="!compact && area && !choices.length && !entry">{{ t('campaignCatalog.noArea') }}</p>
        <p v-else-if="!compact && area" class="catalog-note">{{ t('campaignCatalog.example') }}</p>
    </div>
    </Teleport>
    <div v-if="image || mosaic" class="catalog-view" :style="{opacity: opacity ?? 1}">
      <img v-if="image" :src="image" :alt="title(area) + ' · ' + selected" :style="transform" draggable="false" />
      <CampaignMosaicPreview v-else-if="mosaic" :mosaic="mosaic" :t="t" quiet :style="transform" />
    </div>
  </div>
</template>

<style scoped>
.campaign-catalog { display:flex; flex-direction:column; min-height:0; flex:1; gap:4px; }
.catalog-controls { flex-shrink:0; display:grid; gap:5px; background:var(--control-surface,#151b1e); padding:6px 8px; }
.catalog-controls p { margin:0; }
.catalog-location { display:grid; grid-template-columns:minmax(120px,1fr) minmax(0,3fr); gap:8px; }
.catalog-location label { display:flex; flex-direction:column; gap:4px; min-width:0; color:var(--muted); font-size:12px; }
.catalog-location select { width:100%; }
.catalog-controls select { flex:1; min-width:0; }
.catalog-buttons { display:flex; flex-wrap:wrap; gap:4px; }
.catalog-buttons button { padding:2px 7px; font-size:12px; }
.catalog-variant-group { min-width:0; margin:0; }
.catalog-variant-group h3 { margin:0 0 4px; font-size:11px; font-weight:400; color:var(--muted,#b4ad99); line-height:1.2; }
.catalog-variant-group + .catalog-variant-group { border-top:1px solid #77613a55; margin-top:5px; padding-top:5px; }
.catalog-trail button { border-color:#77613a; font-variant-numeric:tabular-nums; }
.catalog-trail button[aria-current="step"] { border-color:var(--control-gold,#d6ba72); color:#f0d48b; background:#39301d; font-weight:600; }
.catalog-reset { font-size:10px; }
.catalog-choices button { font-variant-numeric:tabular-nums; }
.catalog-attribution,.catalog-note { font-size:11px; color:var(--muted,#b4ad99); }
.catalog-view { flex:1; min-height:0; display:flex; align-items:center; justify-content:center; overflow:hidden; }
.catalog-view img { width:100%; height:100%; object-fit:contain; min-height:0; }
.campaign-catalog.compact { position:relative; height:100%; width:100%; gap:0; }
.compact .catalog-controls { position:absolute; z-index:4; inset:5px 5px auto; padding:7px; border:1px solid #77613a; border-radius:4px; background:var(--control-surface,#151b1e); }
.compact .catalog-variants { position:absolute; z-index:2; bottom:4px; left:4px; right:4px; display:flex; flex-wrap:wrap; gap:4px; pointer-events:none; }
.compact .catalog-variants .catalog-buttons, .compact .catalog-reset { pointer-events:auto; }
.compact .catalog-variants button { padding:1px 5px; min-height:22px; background:#141a1ef0; }
.catalog-variants.catalog-side-variants { position:static; display:flex; flex-direction:column; gap:3px; }
.catalog-side-variants .catalog-buttons { display:flex; flex-direction:column; gap:3px; }
.catalog-side-variants button { width:100%; min-height:23px; padding:2px 4px; font-size:11px; white-space:normal; overflow-wrap:anywhere; }
.catalog-side-variants .catalog-reset { margin-bottom:5px; font-size:10px; }
.catalog-side-variants .catalog-variant-group h3 { font-size:10px; }
.catalog-side-variants .catalog-trail { border-left:1px solid #77613a66; padding-left:5px; }
.catalog-variants:not(.catalog-side-variants) .catalog-variant-group { margin-bottom:5px; }
.catalog-information { position:absolute; z-index:5; inset:5px 5px auto; padding:8px; max-height:calc(100% - 10px); overflow:auto; background:var(--control-surface,#151b1e); border:1px solid #77613a; border-radius:4px; font-size:12px; line-height:1.35; box-sizing:border-box; }
.catalog-information p { margin:5px 0 0; }
.catalog-empty { margin:8px; font-size:11px; color:var(--muted); }
.campaign-catalog.quiet .catalog-controls { display:none; }
.campaign-catalog.quiet { pointer-events:none; }
</style>
