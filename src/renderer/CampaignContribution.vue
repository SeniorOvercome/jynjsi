<script setup lang="ts">
import { ref } from 'vue';
import { campaignContributionLinks, type CampaignContributionTarget } from '../shared/community';
const props = defineProps<{ t: (key: string, vars?: Record<string, string | number>) => string }>();
const error = ref<CampaignContributionTarget | null>(null);
let request = 0;
async function open(target: CampaignContributionTarget) {
  const current = ++request; error.value = null;
  try { if (!window.marketRitual.openCampaignContribution) throw Error(); await window.marketRitual.openCampaignContribution(target); }
  catch { if (current === request) error.value = target; }
}
</script>
<template>
  <div class="tool-description campaign-contribution">
    <p>{{ props.t('campaignSamples.contribute') }}</p>
    <div class="contribution-links"><a :href="campaignContributionLinks.github" @click.prevent="open('github')">GitHub · {{ t('campaignSamples.contributeIssue') }}</a><a :href="campaignContributionLinks.discord" @click.prevent="open('discord')">Discord</a></div>
    <p v-if="error" class="warn" role="alert">{{ t('campaignSamples.openFailed', { url: campaignContributionLinks[error] }) }}</p>
  </div>
</template>
<style scoped>.campaign-contribution{font-size:12px;line-height:1.4}.campaign-contribution p{margin:0}.contribution-links{display:flex;flex-wrap:wrap;gap:6px 12px;margin-top:5px}</style>
