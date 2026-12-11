<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { predecessors, trialRoute, type TrialRoom } from '../core/features/endgame';
import { trialRoomLayout } from '../core/features/trial-layout';
import { sekhemaEntry, sekhemaText, sekhemaRoomText } from '../core/features/sekhema-catalog';
import type { Lang } from '../shared/types';
import type { TrialLiveState } from '../core/features/trial-projection';
const props = withDefaults(defineProps<{ rooms: TrialRoom[]; language?: Lang; t: (key: string) => string; projectionEnabled?: boolean; projectionReady?: boolean }>(), {language:'ru'});
const emit = defineEmits<{projection:[];state:[value:TrialLiveState]}>();
const passed = ref<number[]>([]), opacity = ref(70), labels = ref(true);
const roomName = (room: TrialRoom) => room.name || (room.typeId&&sekhemaEntry(room.typeId)?sekhemaText(sekhemaEntry(room.typeId)!,props.language).name:'');
const effects = (room: TrialRoom) => (room.effects??[]).flatMap(id=>{const entry=sekhemaEntry(id);return entry?[{entry,...sekhemaRoomText(entry,props.language)}]:[];});
const current = ref(0), target = ref<number>();
const selected = ref<number>();
const avoided = ref<number[]>([]);
watch(() => props.rooms, () => { current.value = 0; target.value = props.rooms.at(-1)?.id; avoided.value = []; passed.value = []; selected.value=undefined; }, { immediate: true });
watch([current,target,avoided,passed,opacity,labels], () => emit('state', {current:current.value,target:target.value,avoided:[...avoided.value],passed:[...passed.value],opacity:opacity.value,labels:labels.value}), {deep:true,immediate:true});
function markPassed(id:number) { if (passed.value.includes(id)) {passed.value=passed.value.filter(value=>value!==id);current.value=passed.value.at(-1)??0;} else {passed.value=[...passed.value,id];current.value=id;} }
function toggleAvoid(id:number){avoided.value=avoided.value.includes(id)?avoided.value.filter(value=>value!==id):[...avoided.value,id];}
const available = computed(() => props.rooms.map(room => ({ ...room, from: predecessors(room).map(id => id === current.value ? 0 : id).join(', '), blocked: room.blocked || avoided.value.includes(room.id) || room.id <= current.value })));
const route = computed(() => target.value ? trialRoute(available.value, target.value).route?.ids ?? [] : []);
const positions = computed(() => trialRoomLayout(props.rooms));
const width = computed(() => Math.max(140, ...positions.value.map(room => room.x + 30)));
const height = computed(() => Math.max(80, ...positions.value.map(room => room.y + 25)));
const links = computed(() => positions.value.flatMap(room => predecessors(room).flatMap(id => {
  const from = positions.value.find(item => item.id === id); return from ? [{ from, to: room }] : [];
})));
const selectedRoom=computed(()=>props.rooms.find(room=>room.id===selected.value));
const menuPosition=computed(()=>{
  const point=positions.value.find(room=>room.id===selected.value);
  return point?{left:`clamp(58px, ${point.x/width.value*100}%, calc(100% - 58px))`,top:`${point.y/height.value*100}%`,transform:point.y/height.value>.35?'translate(-50%, calc(-100% - 12px))':'translate(-50%, 12px)'}:undefined;
});
</script>
<template>
  <div class="trial-live">
    <div v-if="projectionReady !== undefined" class="trial-projection-controls">
      <button :disabled="!projectionReady && !projectionEnabled" :aria-pressed="!!projectionEnabled" @click="emit('projection')">{{t(projectionEnabled?'trialLive.hideProjection':'trialLive.project')}}</button>
      <p v-if="!projectionReady" class="muted">{{t('trialLive.projectionMissing')}}</p>
      <template v-if="projectionEnabled"><label>{{t('trialLive.projectionOpacity')}}<input v-model.number="opacity" type="range" min="20" max="100"/></label><label class="check"><input v-model="labels" type="checkbox"/>{{t('trialLive.projectionNumbers')}}</label><details class="description-spoiler"><summary>{{t('descriptionSpoiler.title')}}</summary><div class="description-spoiler-body"><p class="muted">{{t('trialLive.projectionHelp')}}</p><p class="muted">{{t('trialLive.projectionLegend')}}</p></div></details></template>
    </div>
    <p class="muted">{{ t('trialLive.help') }}</p>
    <p v-if="rooms.some(room=>!room.position)" class="muted trial-geometry-help">{{t('trialLive.geometryMissing')}}</p>
    <div class="trial-map-wrap" @keydown.esc="selected=undefined">
    <svg class="trial-live-map" :viewBox="'0 0 ' + width + ' ' + height" :style="{aspectRatio:width+' / '+height}" role="group" :aria-label="t('endgame.trial.title')" @click="selected=undefined">
      <line v-for="link in links" :key="link.from.id + '-' + link.to.id" :x1="link.from.x" :y1="link.from.y" :x2="link.to.x" :y2="link.to.y" :stroke="route.includes(link.to.id) && (route.includes(link.from.id) || current === link.from.id) ? '#91d7a2' : '#59616b'" />
      <g v-for="room in positions" :key="room.id" :data-trial-room="room.id" class="trial-map-room" role="button" tabindex="0" :aria-label="room.id+' · '+(roomName(room)||t('trialLive.room'))" :aria-pressed="selected===room.id" :transform="'translate(' + room.x + ' ' + room.y + ')'" @click.stop="selected=room.id" @keydown.enter.prevent="selected=room.id" @keydown.space.prevent="selected=room.id">
        <title>{{room.id}} · {{roomName(room)||t('trialLive.room')}}</title>
        <circle v-if="target===room.id" r="19" fill="none" stroke="#e0bd64" />
        <circle r="15" :fill="avoided.includes(room.id) || room.blocked ? '#803e3e' : current === room.id ? '#856f32' : route.includes(room.id)||passed.includes(room.id) ? '#326045' : '#25303b'" :stroke="selected===room.id?'#fff':'#c3b282'" :stroke-width="selected===room.id?2:1" />
        <text text-anchor="middle" dominant-baseline="central" fill="white">{{passed.includes(room.id)?'✓':''}}{{ room.id }}</text>
        <path v-if="avoided.includes(room.id)||room.blocked" d="m-10 10 20-20" stroke="#f3a5a0" stroke-width="2" />
      </g>
    </svg>
      <div v-if="selectedRoom" class="trial-room-actions trial-map-actions" :style="menuPosition" @click.stop>
        <span>{{selectedRoom.id}}</span>
        <button type="button" :title="t('trialLive.target')" :aria-label="t('trialLive.target')" :aria-pressed="target === selectedRoom.id" @click="target = selectedRoom.id"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5"/><circle cx="8" cy="8" r="1.5"/><path d="M8 0v3m0 10v3M0 8h3m10 0h3"/></svg></button>
        <button type="button" :title="t('trialLive.passed')" :aria-label="t('trialLive.passed')" :aria-pressed="passed.includes(selectedRoom.id)" @click="markPassed(selectedRoom.id)"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8 3 3 7-7"/></svg></button>
        <button type="button" :title="t('trialLive.avoid')" :aria-label="t('trialLive.avoid')" :aria-pressed="avoided.includes(selectedRoom.id)" @click="toggleAvoid(selectedRoom.id)"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5.5"/><path d="m4 12 8-8"/></svg></button>
      </div>
    </div>
    <div v-if="selectedRoom&&(roomName(selectedRoom)||effects(selectedRoom).length)" class="trial-live-rooms">
      <article class="trial-live-row" :class="{'is-current':current===selectedRoom.id,'is-target':target===selectedRoom.id,'is-avoided':avoided.includes(selectedRoom.id)||selectedRoom.blocked}">
        <div class="trial-room-heading"><span class="trial-room-number">{{selectedRoom.id}}</span><strong>{{roomName(selectedRoom)||t('trialLive.room')}}</strong></div>
        <div v-if="effects(selectedRoom).length" class="trial-live-description"><div v-for="effect in effects(selectedRoom)" :key="effect.entry.id" class="trial-room-effect" :class="'effect-'+effect.entry.category"><span>{{effect.name}}</span><small v-if="effect.description">{{effect.description}}</small></div></div>
      </article>
    </div>
    <p class="trial-live-route">{{ route.length ? route.join(' → ') : t('endgame.trial.unreachable') }}</p>
  </div>
</template>
<style scoped>
.trial-live-map {display:block;width:100%;height:auto;} .trial-live-map text {font-size:12px;}
.trial-map-wrap {position:relative;min-width:0;}
.trial-map-room {cursor:pointer;outline:none;}
.trial-map-room:focus-visible>circle {stroke:#fff;stroke-width:3;}
.trial-map-actions {position:absolute;margin-left:0!important;padding:4px;align-items:center;border:1px solid var(--control-border);border-radius:4px;background:var(--panel);box-shadow:0 2px 8px #0008;z-index:1;}
.trial-map-actions>span {min-width:17px;text-align:center;font-size:11px;color:var(--control-gold);}
.trial-projection-controls{display:grid;gap:5px;margin-bottom:6px}.trial-projection-controls>button{justify-self:start}.trial-projection-controls label{display:flex;gap:5px;align-items:center;font-size:11px}.trial-projection-controls input[type=range]{min-width:0;flex:1}.trial-projection-controls p{margin:0;font-size:11px;line-height:1.3}
.trial-geometry-help {font-size:11px;line-height:1.3;margin:4px 0;}
.trial-live-rooms {display:grid;gap:6px;min-width:0;}
.trial-live-row {border:1px solid var(--panel-border);border-radius:4px;padding:6px 7px;background:var(--panel);min-width:0;}
.trial-live-row.is-current {border-left:3px solid var(--control-gold);padding-left:5px;}
.trial-live-row.is-target {border-color:var(--control-gold);}
.trial-live-row.is-avoided {border-style:dashed;}
.trial-room-heading {display:flex;align-items:center;gap:6px;min-width:0;}
.trial-room-heading>strong {font-size:12px;font-weight:500;line-height:1.2;overflow-wrap:anywhere;}
.trial-room-number {display:grid;place-items:center;min-width:21px;height:21px;padding:0 3px;flex-shrink:0;border:1px solid var(--control-border);border-radius:3px;color:var(--control-gold);font-size:11px;font-weight:600;}
.trial-room-actions {display:flex;gap:3px;flex-shrink:0;margin-left:auto;}
.trial-room-actions button {display:grid;place-items:center;width:23px;height:22px;min-width:23px;padding:3px;}
.trial-room-actions button[aria-pressed=true] {border-color:var(--control-gold);background:var(--control-selected);color:var(--control-gold);}
.trial-room-actions svg {width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round;}
.trial-live-description {display:grid;gap:5px;margin-top:5px;min-width:0;font-size:11px;line-height:1.3;overflow-wrap:anywhere;}
.trial-room-effect {border-left:2px solid currentColor;padding-left:6px;}
.trial-live-description small {display:block;white-space:pre-line;font-size:11px;color:var(--muted);line-height:1.3;}
.trial-live-route {margin:8px 0 0;padding-top:6px;border-top:1px solid var(--panel-border);font-size:11px;color:var(--muted);overflow-wrap:anywhere;}
.effect-affliction,.effect-reward {color:#aaaaff;}.effect-boon {color:var(--control-gold);}
</style>
