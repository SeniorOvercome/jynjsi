import {stripTradeStatScope} from './stat-values';
import type {ItemStatRow} from './stat-catalog';
import {itemTextSegments} from '../price-check/item-text';

/** Combine additive repetitions of the same catalogue stat, including hybrid affixes.
 * Source/condition identities stay separate; more/less multipliers are not additive. */
export function aggregateItemStats(rows:ItemStatRow[]):ItemStatRow[]{
 const result:ItemStatRow[]=[],seen=new Map<string,ItemStatRow>();
 for(const row of rows){
  const explicit=row.candidates.find(c=>/^(?:explicit|implicit|crafted|fractured|desecrated)\.stat_/u.test(c.id));
  if(!explicit||!explicit.values.length||row.computed||row.propertyIndex!==undefined||row.lineIndex===undefined||row.candidates.some(c=>c.values.length!==explicit.values.length||!c.values.every(Number.isFinite))||/\b(?:more|less)\b|(?:больше|меньше) /iu.test(explicit.text)){result.push(row);continue;}
  const key=JSON.stringify([row.sourceKind,!!row.fixedValue,row.candidates.map(c=>[c.type,c.id,c.text,[...(c.alternativeIds??[])].sort(),c.values.length]).sort()]);
  const previous=seen.get(key);
  const contribution={text:row.text,lineIndex:row.lineIndex,affix:row.affix};
  if(!previous){const copy={...row,contributions:[contribution],candidates:row.candidates.map(c=>({...c,values:[...c.values]}))};seen.set(key,copy);result.push(copy);continue;}
  previous.contributions!.push(contribution);
  for(const candidate of previous.candidates){const next=row.candidates.find(c=>c.id===candidate.id)!;candidate.values=candidate.values.map((value,index)=>Number((value+next.values[index]!).toFixed(6)));}
  const values=previous.candidates.find(c=>c.id===explicit.id)!.values.map(value=>explicit.inverted?-value:value);
  const fmt=(n:number)=>String(Number(n.toFixed(6))).replace('.',row.text.includes(',')?',':'.');
  const template=explicit.inverted?row.text.replace(/\([^)]*\)/gu,'').replace(/[+\-]?\d+(?:[.,]\d+)?/gu,'#'):stripTradeStatScope(explicit.text);
  let at=0;previous.text=template.replace(/#/gu,()=>{const value=values[at++]!;return (at===1&&row.text.startsWith('+')&&!template.includes('+#')&&value>=0?'+':'')+fmt(value);});previous.segments=itemTextSegments(previous.text);
 }
 return result.map(row=>row.contributions?.length===1?((({contributions,...rest})=>rest)(row)):row);
}
