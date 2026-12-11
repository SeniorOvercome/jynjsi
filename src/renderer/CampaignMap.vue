<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { campaignCatalogAreaTitle } from '../core/features/campaign-catalog';
import CampaignMapLegend from './CampaignMapLegend.vue';
import { campaignGuide } from '../core/features/area-guide';
import { campaignSketches, sketchTransform } from '../core/features/campaign-layouts';
import { clampPanelPosition } from '../core/platform/window/panels';
import type { Lang, PanelPlacement, Point, Rect } from '../shared/types';
import PanelPin from './PanelPin.vue';
import CampaignCatalog from './CampaignCatalog.vue';
import CampaignMosaicPreview from './CampaignMosaicPreview.vue';

const props = defineProps<{ choices?:{id:string;areaId:string;kind:'sample'|'layout'}[];selectedChoice?:string;error?:string;mosaic?:import('../core/features/campaign-mosaic').CampaignMosaic;area?: string; language: Lang; viewport: Rect; position?: PanelPlacement; t:(key:string,vars?:Record<string,string|number>)=>string }>();
const emit = defineEmits<{ close:[];choose:[id:string] }>();
const api = window.marketRitual;
const root = ref<HTMLElement>();
const catalogVariantTarget = ref<HTMLElement>();
const catalogKind = ref<'image'|'document'|null>(null);
const area = ref(props.mosaic?.areaId??props.area ?? '');
const catalogMode = ref(!props.mosaic);
const pickerOpen = ref(false), informationOpen = ref(false), legendOpen = ref(false), catalogArea = ref(area.value);
const mapTitle = computed(() => campaignCatalogAreaTitle(catalogMode.value ? catalogArea.value || area.value : area.value, props.language));
const choice = ref(0), rotation = ref(0), mirrored = ref(false), scale = ref(1), opacity = ref(40), pinned = ref(!!props.mosaic);
defineExpose({showControls:()=>{pinned.value=false;}});
const desired = ref<Point>(props.position ?? {x:90,y:100});
const size = ref(props.position?.size ?? {width:500,height:460});
const position = computed(()=>clampPanelPosition(desired.value,size.value,props.viewport));
const variants = computed(()=>campaignSketches.filter(sketch=>sketch.area===area.value));
const sketch = computed(()=>variants.value[choice.value]);
const available = [...new Set(campaignSketches.map(sketch=>sketch.area))];
const languageIndex = computed(()=>props.language==='ru'?0:1);
const mosaicTransform=computed(()=>({transform:`rotate(${rotation.value}deg) scale(${mirrored.value?-scale.value:scale.value},${scale.value})`,transformOrigin:'center center'}));
const transform = computed(()=>sketchTransform(rotation.value,mirrored.value,scale.value));
watch(()=>props.area,value=>{if(!props.mosaic){area.value=value??'';catalogArea.value=area.value;}});
watch(()=>props.mosaic,value=>{if(value){area.value=value.areaId;catalogMode.value=false;pinned.value=true;}});
watch(area,()=>{choice.value=0;rotation.value=0;mirrored.value=false;scale.value=1;});
watch(pinned,()=>{pickerOpen.value=false;informationOpen.value=false;legendOpen.value=false;void api.setInteractive(false);});
function showPicker(mode?:boolean){if(mode!==undefined)catalogMode.value=mode;pickerOpen.value=!pickerOpen.value||mode!==undefined;informationOpen.value=false;legendOpen.value=false;}
function showInformation(){informationOpen.value=!informationOpen.value;pickerOpen.value=false;legendOpen.value=false;}
function showLegend(){legendOpen.value=!legendOpen.value;pickerOpen.value=false;informationOpen.value=false;}
function closePopovers(){pickerOpen.value=false;informationOpen.value=false;legendOpen.value=false;}
function save(){void api.setPanelPosition('campaignMap',position.value.x,position.value.y,size.value);}
let drag:{origin:Point;pointer:Point}|null=null;
function move(event:PointerEvent){if(drag)desired.value={x:drag.origin.x+event.clientX-drag.pointer.x,y:drag.origin.y+event.clientY-drag.pointer.y};}
function end(){if(drag){drag=null;save();}window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',end);window.removeEventListener('blur',end);}
function start(event:PointerEvent){if(pinned.value||event.button!==0||(event.target as HTMLElement).closest('button,input,select'))return;drag={origin:{...position.value},pointer:{x:event.clientX,y:event.clientY}};window.addEventListener('pointermove',move);window.addEventListener('pointerup',end);window.addEventListener('blur',end);event.preventDefault();}
let resizeStart:{width:number;height:number}|undefined;
function beginResize(){if(root.value&&!pinned.value)resizeStart={width:root.value.offsetWidth,height:root.value.offsetHeight};}
function finishResize(){if(root.value&&resizeStart&&!pinned.value&&(root.value.offsetWidth!==resizeStart.width||root.value.offsetHeight!==resizeStart.height)){size.value={width:root.value.offsetWidth,height:root.value.offsetHeight};save();}resizeStart=undefined;}
function close(){void api.setInteractive(false);emit('close');}
onBeforeUnmount(()=>{end();void api.setInteractive(false);});
</script>

<template>
 <section ref="root" class="campaign-map" :class="{pinned}" :data-interactive-region="!pinned?'true':undefined" @mouseenter="!pinned&&api.setInteractive(true)" @mouseleave="api.setInteractive(false)" @keydown.esc.stop="closePopovers" :style="{left:position.x+'px',top:position.y+'px',width:Math.min(size.width,viewport.width)+'px',height:Math.min(size.height,viewport.height)+'px'}" @pointerdown="beginResize" @pointerup="finishResize">
  <header class="ornate-panel" @pointerdown="start">
   <strong>⠿ {{t('campaignMap.title')}}</strong><span :title="mapTitle">{{mapTitle || t('campaignMap.unknown')}}</span>
   <PanelPin :pinned="pinned" :label="t(pinned?'areaGuide.unpin':'areaGuide.pin')" @toggle="pinned=!pinned"/><button type="button" :title="t('areaGuide.close')" :aria-label="t('areaGuide.close')" @click="close">×</button>
  </header>
  <div class="map-workspace">
   <nav class="map-sidebar" :aria-label="t('campaignMap.controls')">
    <button type="button" data-map-action="catalog" :class="{selected:catalogMode}" :title="t('campaignCatalog.title')" :aria-label="t('campaignCatalog.title')" @click="showPicker(true)">🗺</button>
    <button type="button" data-map-action="saved" :class="{selected:!catalogMode}" :title="t('campaignCatalog.saved')" :aria-label="t('campaignCatalog.saved')" @click="showPicker(false)">📁</button>
    <button type="button" data-map-action="picker" :aria-expanded="pickerOpen" :title="t('campaignMap.choose')" :aria-label="t('campaignMap.choose')" @click="showPicker()">⚙</button>
    <button type="button" data-map-action="information" :aria-expanded="informationOpen" :title="t('campaignMap.information')" :aria-label="t('campaignMap.information')" @click="showInformation">ⓘ</button>
    <button type="button" data-map-action="legend" :aria-expanded="legendOpen" :title="t('campaignMap.legend')" :aria-label="t('campaignMap.legend')" @click="showLegend">☷</button>
    <div ref="catalogVariantTarget" class="map-variants-side"></div>
   </nav>
   <div class="map-canvas">
    <div v-if="!catalogMode && pickerOpen && !pinned" class="map-popup map-picker">
     <label v-if="choices?.length">{{t('campaignMap.area')}}<select :value="selectedChoice" @change="emit('choose',($event.target as HTMLSelectElement).value)"><option v-if="!selectedChoice" value="">{{t('campaignSamples.choose')}}</option><option v-for="(entry,index) in choices" :key="entry.id" :value="entry.id">{{campaignGuide[entry.areaId]?.title[languageIndex]??entry.areaId}} · {{index+1}}</option></select></label>
     <label v-else>{{t('campaignMap.area')}}<select v-model="area" :disabled="!available.length"><option v-if="!available.includes(area)" :value="area">{{campaignGuide[area]?.title[languageIndex]??t('campaignMap.unknown')}}</option><option v-for="id in available" :key="id" :value="id">{{campaignGuide[id]?.title[languageIndex]}}</option></select></label>
     <div class="variant-buttons"><button v-for="(variant,index) in variants" :key="variant.id" :class="{selected:index===choice}" :title="t(variant.clue)" @click="choice=index">{{t('campaignMap.variant',{n:index+1})}}</button></div>
    </div>
    <div v-if="!catalogMode && informationOpen && !pinned" class="map-popup map-information"><strong>{{t('campaignMap.information')}}</strong><p>{{t('campaignMap.help')}}</p><p>{{t('campaignMap.autoExplanation')}}</p></div>
    <div v-if="legendOpen && !pinned" class="map-popup map-legend" role="region" :aria-label="t('campaignMap.legend')"><strong>{{t('campaignMap.legend')}}</strong><CampaignMapLegend :catalog="catalogMode && catalogKind !== 'document'" :t="t" /></div>
    <p v-if="error && !catalogMode" class="sketch-warning">{{t(error)}}</p>
    <p v-if="!catalogMode && !mosaic" class="sketch-warning">{{t(sketch?'campaignMap.unverified':'campaignMap.empty')}}</p>
    <CampaignCatalog v-if="catalogMode" compact :variant-target="catalogVariantTarget" :area="area" :language="language" :t="t" :quiet="pinned" :picker-open="pickerOpen" :information="informationOpen" :transform="mosaicTransform" :opacity="opacity/100" @area-change="catalogArea=$event" @kind-change="catalogKind=$event" @chosen="pickerOpen=false" />
    <CampaignMosaicPreview v-else-if="mosaic" class="live-mosaic" :style="mosaicTransform" :mosaic="mosaic" :t="t" quiet :opacity="opacity/100" :line-color="mosaic.colors?'#'+mosaic.colors.boundary.map(n=>n.toString(16).padStart(2,'0')).join(''):undefined" :frontier-color="mosaic.colors?'#'+mosaic.colors.frontier.map(n=>n.toString(16).padStart(2,'0')).join(''):undefined"/>
    <svg v-else-if="sketch" class="map-drawing" viewBox="0 0 500 420" :style="{opacity:opacity/100}" role="img" :aria-label="t('campaignMap.unverified')">
     <g :transform="transform"><path class="boundary" :d="sketch.outline"/><path v-for="(path,index) in sketch.paths" :key="index" class="route" :d="path"/>
      <g v-for="marker in sketch.markers" :key="marker.label" :class="['marker',marker.kind]" :transform="`translate(${marker.at.x} ${marker.at.y})`"><circle r="8"/><g :transform="`scale(${mirrored?-1:1} 1) rotate(${-rotation})`"><text y="-15" text-anchor="middle">{{t(marker.label)}}</text></g></g>
     </g>
    </svg>
   </div>
  </div>
  <footer class="map-transform-controls" :aria-label="t('campaignMap.transformControls')">
   <button type="button" :disabled="!catalogMode&&!mosaic&&!sketch" :title="t('campaignMap.rotate')" :aria-label="t('campaignMap.rotate')" @click="rotation=(rotation+90)%360">↻</button>
   <button type="button" :disabled="!catalogMode&&!mosaic&&!sketch" :class="{selected:mirrored}" :title="t('campaignMap.mirror')" :aria-label="t('campaignMap.mirror')" @click="mirrored=!mirrored">↔</button>
   <label :title="t('campaignMap.scale')"><span aria-hidden="true">⌕</span><input v-model.number="scale" :aria-label="t('campaignMap.scale')" type="range" min="0.5" max="1.5" step="0.05"/><output>{{Math.round(scale*100)}}%</output></label>
   <label :title="t('campaignMap.opacity')"><span aria-hidden="true">◐</span><input v-model.number="opacity" :aria-label="t('campaignMap.opacity')" type="range" min="20" max="100" step="5"/></label>
  </footer>
 </section>
</template>

<style scoped>
.campaign-map{position:absolute;display:flex;flex-direction:column;min-width:280px;min-height:240px;max-width:100%;max-height:100%;resize:both;overflow:hidden;user-select:none;pointer-events:auto;font-size:12px;box-sizing:border-box}
.campaign-map header{display:flex;align-items:center;gap:5px;flex-shrink:0;padding:3px 5px;background:var(--control-surface,#151b1e);pointer-events:auto;cursor:move}
.campaign-map header strong{white-space:nowrap;font-size:12px}.campaign-map header>span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--control-gold);font-size:11px}
.campaign-map button{padding:1px 4px;min-height:22px;min-width:22px;font-size:12px}.selected{border-color:var(--control-gold);background:var(--control-selected)}
.map-workspace{display:flex;flex:1;min-height:0;min-width:0}.map-sidebar{display:flex;flex-direction:column;gap:3px;padding:4px 3px;background:#13191cde;flex:0 0 28px;box-sizing:border-box}.map-sidebar button{width:22px;height:24px;padding:0}.map-variants-side{min-height:0;overflow-y:auto;scrollbar-width:none;flex:1}
.map-sidebar:has(.catalog-variant-group){flex-basis:104px;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:24px 24px minmax(0,1fr);align-content:start;gap:3px;padding:4px}
.map-sidebar:has(.catalog-variant-group)>button{justify-self:center}
.map-sidebar:has(.catalog-variant-group) .map-variants-side{grid-column:1/-1;grid-row:3;min-width:0;padding-top:4px}

.map-canvas{position:relative;display:flex;flex-direction:column;flex:1;min-width:0;min-height:0;overflow:hidden}.map-transform-controls{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:5px;padding:3px 5px;background:#13191cde;flex-shrink:0}.map-transform-controls label{display:flex;align-items:center;gap:4px}.map-transform-controls input{width:70px;margin:0;height:18px}.map-transform-controls output{font-size:10px;font-variant-numeric:tabular-nums;min-width:29px;color:var(--muted)}
.map-popup{position:absolute;z-index:5;inset:5px 5px auto;max-height:calc(100% - 10px);overflow:auto;padding:8px;background:var(--control-surface,#151b1e);border:1px solid #77613a;border-radius:4px;box-sizing:border-box}.map-popup p{margin:5px 0 0;line-height:1.35}.map-picker label{display:grid;gap:4px}.map-picker select{width:100%;min-width:0}.variant-buttons{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}
.sketch-warning{flex-shrink:0;margin:3px 5px;padding:3px 5px;font-size:11px;background:#141a1ee6;color:#e3c78d;pointer-events:none}.live-mosaic{flex:1;min-height:0}.map-drawing{width:100%;flex:1;min-height:0;pointer-events:none;filter:drop-shadow(0 1px 2px #000)}.boundary{fill:none;stroke:#d9dee2;stroke-width:2}.route{fill:none;stroke:#c3a566;stroke-width:3;stroke-dasharray:6 5}.marker circle{fill:#151b1e;stroke:#d9dee2;stroke-width:2}.marker.boss circle{stroke:#e69a9a}.marker.exit circle{stroke:#8bbceb}.marker.clue circle{stroke:#d8ba73}.marker text{fill:#eee7db;font-size:12px;paint-order:stroke;stroke:#101719;stroke-width:4px;stroke-linejoin:round}
.campaign-map.pinned{resize:none;pointer-events:none}.pinned header,.pinned .map-sidebar,.pinned .map-transform-controls,.pinned .sketch-warning{display:none;pointer-events:none}.pinned .map-workspace{height:100%}.pinned .map-canvas{pointer-events:none}
</style>
