<script setup lang="ts">
import InfoTip from './InfoTip.vue';
import { acceleratorLabel } from '../core/platform/hotkeys';
import {computed,ref,onMounted,watch} from 'vue';
import {type ModuleAction} from '../core/platform/hotkeys/modules';
import {quickMenuGroups} from './quick-menu-groups';
import {useItemCapture} from './use-item-capture';
const props=defineProps<{t:(key:string,vars?:Record<string,string|number>)=>string}>();const emit=defineEmits<{close:[]}>();
const activeGroup=ref('trading');
const query=ref(''),shortcuts=ref<Record<string,string>>({});const {busy,remaining,notice,read,cancel}=useItemCapture();
const title=(a:string)=>props.t(a==='price'?'price.title':a==='market'?'marketSearch.title':a==='settings'?'settings.title':'settings.module.'+a);
const hintEpoch=ref(0);
watch([activeGroup,query,busy],()=>{hintEpoch.value++;});
const search=computed(()=>query.value.trim().toLowerCase());
const groups=computed(()=>quickMenuGroups.filter(group=>search.value||group.id===activeGroup.value).map(group=>({...group,sections:group.sections.map(section=>({...section,actions:section.actions.filter(action=>!search.value||[title(action),props.t(group.title),section.title?props.t(section.title):''].some(text=>text.toLowerCase().includes(search.value)))})).filter(section=>section.actions.length)})).filter(group=>group.sections.length));
function selectGroup(id:string){activeGroup.value=id;query.value='';}
onMounted(async()=>{try{const settings=await window.marketRitual.settings();shortcuts.value={...settings.moduleHotkeys,price:settings.priceCheckHotkey ?? '',market:settings.openMarketHotkey ?? '',settings:settings.openSettingsHotkey ?? ''};}catch{/* Menu remains usable without shortcut labels. */}});
async function open(action:string){try{if(action==='price'){const r=await read();if(r){await window.marketRitual.transferItem?.('price',r.text);emit('close');}return;}await window.marketRitual.openModule?.(action as ModuleAction|'market'|'settings');emit('close');}catch{notice.value='handoff.failed';}}
</script>
<template><div class="companion-tool quick-menu">
 <details class="description-spoiler"><summary>{{t('descriptionSpoiler.title')}}</summary><div class="description-spoiler-body">{{t('quick.help')}}</div></details>
 <input v-model="query" type="search" :placeholder="t('quick.search')" :aria-label="t('quick.search')"/>
 <nav class="quick-tabs" role="tablist" :aria-label="t('quick.categories')"><div v-for="group in quickMenuGroups" :key="group.id" class="quick-tab-item"><button type="button" role="tab" :data-quick-group="group.id" :aria-selected="!search&&activeGroup===group.id" :class="{active:!search&&activeGroup===group.id}" @click="selectGroup(group.id)">{{t(group.title)}}</button><InfoTip :key="group.id+':'+hintEpoch" click-only class="quick-corner-info" :data-quick-help="group.id" :text="t('quick.description.group.'+group.id)" :label="t('quick.descriptionLabel',{name:t(group.title)})" /></div></nav>
 <p v-if="!groups.length" class="muted">{{t('quick.empty')}}</p>
 <section v-for="group in groups" :key="group.id" class="quick-category" :aria-label="t(group.title)">
  <h3 v-if="search">{{t(group.title)}}</h3>
  <div v-for="(section,index) in group.sections" :key="index" class="quick-section"><h4 v-if="section.title">{{t(section.title)}}</h4><div class="quick-grid"><div v-for="action in section.actions" :key="action" class="quick-action-item"><button class="quick-action-button" type="button" :data-module-action="action" :disabled="busy" @click="open(action)"><span>{{title(action)}}</span><small v-if="shortcuts[action]">{{acceleratorLabel(shortcuts[action] ?? '')}}</small></button><InfoTip :key="action+':'+hintEpoch" click-only class="quick-corner-info" :data-quick-help="action" :text="t('quick.description.action.'+action)" :label="t('quick.descriptionLabel',{name:title(action)})" /></div></div></div>
 </section>
 <p v-if="busy" role="status">{{remaining?t('tools.captureCountdown',{seconds:remaining}):t('tools.capturing')}}</p><p v-else-if="notice" class="warn">{{t(notice)}}</p><button v-if="busy" @click="cancel">{{t('capture.cancel')}}</button>
</div></template>
<style scoped>
.quick-menu{display:grid;gap:8px}.quick-tabs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;padding-bottom:7px;border-bottom:1px solid var(--control-border)}.quick-tabs [role="tab"]{min-width:0;min-height:30px;padding:4px 22px;font-size:12px;line-height:1.2;width:100%;height:100%}.quick-tabs .active{border-color:var(--control-gold);background:var(--control-selected)}.quick-category{display:grid;gap:9px;min-width:0}.quick-category h3{margin:2px 0;font-size:12px;color:var(--control-gold)}.quick-section h4{margin:0 0 4px;font-size:11px;font-weight:400;color:var(--muted)}.quick-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:5px}.quick-grid .quick-action-button{display:flex;justify-content:space-between;align-items:center;text-align:left;gap:6px;min-width:0;min-height:30px;font-size:12px;width:100%;height:100%;padding-right:22px}.quick-grid .quick-action-button>span{min-width:0}.quick-grid small{color:var(--muted);font-size:10px;flex-shrink:0;white-space:nowrap}

.quick-tab-item,.quick-action-item{position:relative;min-width:0}
.quick-corner-info{position:absolute;top:3px;right:3px;z-index:1}
.quick-corner-info :deep(.info-tip-button){width:14px;height:14px;min-width:14px;min-height:14px;padding:0;line-height:12px;font-size:10px;border-radius:50%}
</style>
