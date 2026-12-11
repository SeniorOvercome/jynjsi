export function isSekhemaArea(id: string | undefined): boolean {
  return !!id && /^(?:g2_13(?:_|$)|sanctum)/i.test(id);
}
const titles=new Set(['испытаниесилы','испытаниеволи','испытаниехитрости','испытаниевремени','testofstrength','testofwill','testofcunning','testoftime','испытаниесехем','trialofthesekhemas','trialofsekhemas']);
const mapText = (line: string) => {
  let text = line.normalize('NFC').toLowerCase().replace(/ё/gu, 'е').replace(/[^\p{L}]/gu, '');
  if ((text.match(/[а-я]/gu)?.length ?? 0) > text.length / 2) {
    const similar: Record<string, string> = { a:'а', c:'с', e:'е', o:'о', p:'р', x:'х', y:'у', t:'т', k:'к', m:'м', h:'н', b:'в' };
    text = text.replace(/[aceopxytkmhb]/gu, character => similar[character]!);
  }
  return text;
};
export function isSekhemaMapText(lines: readonly string[]): boolean {
  const text = lines.map(mapText);
  return text.some((line, index) => titles.has(line)
    || ['испытание', 'testof', 'trialof', 'trialofthe'].includes(line) && titles.has(line + (text[index + 1] ?? '')));
}
/** Fail closed; two positive readings avoid drawing over an unrelated screen. */
export class SekhemaMapVisibility {
  private positiveAt: number | undefined;
  visible = false;
  sample(value: boolean | null, now: number): boolean {
    if (value !== true) { this.positiveAt = undefined; this.visible = false; }
    else if (this.positiveAt !== undefined && now - this.positiveAt >= 500 && now - this.positiveAt <= 6000) this.visible = true;
    else if (!this.visible) this.positiveAt = now;
    return this.visible;
  }
}
/** Open on each confirmed map appearance; two negative readings rearm the next opening. */
export class SekhemaAutoOpen {
  private pid: number | undefined;
  private opened=false;
  private firstPositive: number | undefined;
  private firstNegative: number | undefined;
  private area: string | undefined;
  private entryInstance: string | undefined;
  epoch=0;
  update(enabled:boolean,area:string|undefined,pid:number|undefined,instance?:string):boolean {
    const active=enabled&&isSekhemaArea(area)?pid:undefined;
    if(active!==this.pid){this.pid=active;this.opened=false;this.firstPositive=undefined;this.firstNegative=undefined;this.entryInstance=undefined;this.epoch++;}
    const nextArea=active!==undefined?area?.toLowerCase():undefined;
    if(nextArea!==this.area){
      if(nextArea==='g2_13'&&this.area!==undefined)this.opened=false;
      this.area=nextArea;this.firstPositive=undefined;this.firstNegative=undefined;this.epoch++;
    }
    if(active!==undefined&&nextArea==='g2_13'&&instance!==undefined&&instance!==this.entryInstance){
      this.entryInstance=instance;this.opened=false;this.firstPositive=undefined;this.firstNegative=undefined;this.epoch++;
    }
    return active!==undefined;
  }
  sample(visible:boolean|null,now:number):boolean {
    if(this.pid===undefined)return false;
    if(visible!==true){
      this.firstPositive=undefined;
      if(visible===false&&this.opened){
        if(this.firstNegative!==undefined&&now-this.firstNegative>=500&&now-this.firstNegative<=6000){this.opened=false;this.firstNegative=undefined;}
        else this.firstNegative=now;
      }else this.firstNegative=undefined;
      return false;
    }
    this.firstNegative=undefined;
    if(this.opened)return false;
    if(this.firstPositive!==undefined&&now-this.firstPositive>=500&&now-this.firstPositive<=6000){this.opened=true;this.firstPositive=undefined;return true;}
    this.firstPositive=now;return false;
  }
}
