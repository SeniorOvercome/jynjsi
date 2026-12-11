// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
import type { StatCandidate } from '../market-api/stat-catalog';
import { valuesForStatText } from '../market-api/stat-values';
import { propertyKey, requirementProperties, firstNumber, meanDamage } from './item-properties';
import type { TooltipLine } from './tooltip';

/** Match the selected stat's identity/wording, regardless of its roll or search bounds. */
export function tooltipLineMatches(line: TooltipLine, selected: readonly StatCandidate[]): boolean {
  return selected.some(candidate => {
    if (candidate.id.startsWith('property.')) {
      const key = candidate.id.slice(9);
      if (line.kind === 'requirement') return requirementProperties(line.text.replace(/^[^:]+:\s*/u, '')).some(part => part.key === key);
      if (!['property', 'meta'].includes(line.kind)) return false;
      return propertyKey(line.text.split(':')[0]!.trim()) === key;
    }
    if (line.kind !== 'mod' && line.kind !== 'skill') return false;
    if (line.kind === 'mod' && (candidate.type === 'implicit') !== (line.affix === 'implicit')) return false;
    if (line.statId && [candidate.id, ...(candidate.alternativeIds ?? [])].includes(line.statId)) return true;
    return valuesForStatText(candidate.text, line.text) !== null
      || line.text.split('\n').some(text => valuesForStatText(candidate.text, text) !== null);
  });
}

/** Show captured rolls, never the editable search bounds. Ambiguous source matches stay blank. */
export function tooltipSourceValue(line: TooltipLine, source: readonly StatCandidate[]): string | undefined {
  const matches = source.filter(candidate => tooltipLineMatches(line, [candidate]));
  if (matches.length !== 1 || !matches[0]!.values.length) return undefined;
  const candidate = matches[0]!;
  // Catalogue reductions use a negative increase for querying; show the captured roll.
  return candidate.values.map((value, index) => String(Math.round(value * (candidate.inverted && index === 0 ? -1 : 1) * 100) / 100)).join(' – ');
}

export type SourceComparisonValue = { value:string; direction:'up'|'down'|null; delta:number|null };
/** Compare each displayed source roll to the corresponding found-item roll. */
export function tooltipSourceComparison(line:TooltipLine, source:readonly StatCandidate[]):SourceComparisonValue[] {
  const matches=source.filter(candidate=>tooltipLineMatches(line,[candidate]));
  if(matches.length!==1||!matches[0]!.values.length)return [];
  const candidate=matches[0]!;
  let found:number[]|null=null;
  if(candidate.id.startsWith('property.')){
    const key=candidate.id.slice(9);
    const value=line.kind==='requirement'
      ? requirementProperties(line.text.replace(/^[^:]+:\s*/u,'')).find(part=>part.key===key)?.value
      : key==='damage'?meanDamage(line.text.slice(line.text.indexOf(':')+1)):firstNumber(line.text.slice(line.text.indexOf(':')+1));
    if(value!==undefined)found=[value];
  }else{
    found=valuesForStatText(candidate.text,line.text);
    if(!found){
      const parts=line.text.split('\n').map(text=>valuesForStatText(candidate.text,text)).filter((values):values is number[]=>values!==null);
      if(parts.length===1)found=parts[0]!;
    }
  }
  const rounded=(n:number)=>Math.round(n*100)/100;
  return candidate.values.map((raw,index)=>{
    const sign=candidate.inverted&&index===0?-1:1,value=rounded(raw*sign);
    const other=found?.length===candidate.values.length?found[index]:undefined;
    const delta=other!==undefined&&Number.isFinite(other)&&Number.isFinite(value)?rounded(value-rounded(other*sign)):null;
    return {value:String(value),direction:delta===null||delta===0?null:delta>0?'up':'down',delta};
  });
}
