<script setup lang="ts">
import {ref} from 'vue';
import FilterMinimapIcon from './FilterMinimapIcon.vue';
import type {LootRule} from '../core/features/loot-filter';
type Appearance=Partial<Pick<LootRule,'text'|'border'|'background'|'size'|'sound'|'soundFile'|'volume'|'minimapIcon'>>;
defineProps<{model:Appearance;t:(key:string)=>string;sounds:{name:string;label:string}[];label:string}>();
const emit=defineEmits<{choose:[Event];preview:[];upload:[Event];volume:[number]}>();
const fileInput=ref<HTMLInputElement>();
</script>
<template>
 <div class="filter-appearance">
  <div class="filter-style">
   <label v-for="field in (['text','border','background'] as const)" :key="field">{{t('filter.'+field)}}<input :value="model[field]??({text:'#ffffff',border:'#c6a567',background:'#10151b'}[field])" type="color" @input="model[field]=($event.target as HTMLInputElement).value"/></label>
   <label>{{t('filter.fontSize')}}<input :value="model.size??32" type="number" min="1" max="45" @input="model.size=Number(($event.target as HTMLInputElement).value)"/></label>
  </div>
  <FilterMinimapIcon class="rule-minimap" :model-value="model.minimapIcon??null" :t="t" @update:model-value="model.minimapIcon=$event"/>
  <div class="filter-sound-controls">
   <label>{{t('filter.sound')}}<select :value="model.soundFile||String(model.sound??0)" @change="emit('choose',$event)"><option value="0">{{t('filter.none')}}</option><option v-for="id in 16" :key="id" :value="String(id)">{{t('filter.signal')}} {{id}}</option><option v-for="sound in sounds" :key="sound.name" :value="sound.name">{{sound.label}}</option><option v-if="model.soundFile&&!sounds.some(sound=>sound.name===model.soundFile)" :value="model.soundFile">{{model.soundFile}}</option></select></label>
   <label>{{t('filter.volume')}} · {{model.volume??200}}<input :value="model.volume??200" type="range" min="0" max="300" step="10" @input="model.volume=Number(($event.target as HTMLInputElement).value);emit('volume',model.volume)" @change="emit('preview')"/></label>
   <button type="button" :disabled="!model.sound&&!model.soundFile" :title="t('filter.listen')" :aria-label="t('filter.listen')" @click="emit('preview')">▶</button>
   <button type="button" :title="t('filter.soundHelp')" @click="fileInput?.click()">{{t('filter.uploadSound')}}</button>
   <input ref="fileInput" class="file-input" type="file" accept=".mp3,.wav,.ogg" :aria-label="t('filter.uploadSound')" @change="emit('upload',$event)"/>
  </div>
  <div class="filter-preview" :style="{color:model.text??'#ffffff',background:model.background??'#10151b',borderColor:model.border??'#c6a567',fontSize:(model.size??32)+'px'}">{{label||t('filter.preview')}}</div>
 </div>
</template>
<style scoped>
.filter-appearance{display:grid;gap:8px;min-width:0}.filter-style{display:flex;flex-wrap:wrap;gap:8px;align-items:end}.filter-style label{display:grid;gap:4px;flex:1;min-width:65px}.filter-style input{max-width:100%;width:100%}.filter-style input[type=color]{height:28px;max-width:64px}.filter-sound-controls{display:flex;flex-wrap:wrap;gap:6px;align-items:end;border-top:1px solid var(--control-border);padding-top:7px}.filter-sound-controls label{flex:1;min-width:130px;display:grid;gap:4px}.filter-sound-controls input[type=range]{width:100%;padding:0}.filter-sound-controls button{min-height:26px}.file-input{display:none}.filter-preview{padding:7px;text-align:center;border:1px solid;font-family:Georgia,serif;overflow-wrap:anywhere}
</style>
