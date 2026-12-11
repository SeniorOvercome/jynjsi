<script setup lang="ts">
import { exileUiLicense, exileUiRepository } from '../core/features/exile-ui-notice';
defineProps<{ t: (key: string) => string }>();
const openSource = () => window.marketRitual.openCampaignCatalogSource?.();
</script>
<template>
  <details class="settings-group exile-ui-notice">
    <summary>Exile-UI · MIT</summary>
    <div class="settings-group-body">
      <p>{{ t('thirdParty.exileUi') }}</p>
      <a :href="exileUiRepository" @click.prevent="openSource">Exile-UI · Lailloken · GitHub</a>
      <pre>{{ exileUiLicense }}</pre>
    </div>
  </details>
</template>
<style scoped>
p { margin:0 0 6px; font-size:12px; line-height:1.4; }
pre { white-space:pre-wrap; overflow-wrap:anywhere; max-height:180px; overflow:auto; font-size:11px; line-height:1.4; }
</style>
