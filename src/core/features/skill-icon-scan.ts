export type SkillIconRect = { x:number; y:number; width:number; height:number };
export type SkillPixels = { width:number; height:number; data:ArrayLike<number> };

/** Ignore the frame and lower key label when deciding whether a slot is occupied. */
export function occupiedSkillSlot(image:SkillPixels, rect:SkillIconRect):boolean {
  const values:number[]=[]; let colorful=0, visible=0;
  for(let y=.18;y<.72;y+=.06)for(let x=.18;x<.82;x+=.06){
    const px=Math.min(image.width-1,Math.max(0,Math.round(rect.x+x*rect.width)));
    const py=Math.min(image.height-1,Math.max(0,Math.round(rect.y+y*rect.height)));
    const i=(py*image.width+px)*4,r=image.data[i]!,g=image.data[i+1]!,b=image.data[i+2]!;
    const l=.2126*r+.7152*g+.0722*b;values.push(l);
    if(l>32)visible++; if(Math.max(r,g,b)-Math.min(r,g,b)>18&&l>20)colorful++;
  }
  values.sort((a,b)=>a-b);
  const spread=values[Math.floor(values.length*.9)]!-values[Math.floor(values.length*.1)]!;
  return spread>20 && (visible/values.length>.18 || colorful/values.length>.12);
}

/** Standard keyboard/mouse HUD: icons form regular rows to the left of the mana globe. */
export function detectSkillIcons(image:SkillPixels):SkillIconRect[] {
  const {width:w,height:h,data}=image;
  if(w<16||h<16||data.length<w*h*4)return [];
  const light=new Float32Array(w*h);
  for(let i=0;i<light.length;i++)light[i]=.2126*data[i*4]!+.7152*data[i*4+1]!+.0722*data[i*4+2]!;
  const at=(x:number,y:number)=>light[Math.max(0,Math.min(h-1,y))*w+Math.max(0,Math.min(w-1,x))]!;
  const candidates:(SkillIconRect&{score:number})[]=[];
  const step=Math.max(1,Math.round(h/160));
  for(let side=Math.max(16,Math.round(h*.18));side<=Math.min(h*.29,w/3);side+=step*2){
    for(let y=Math.max(2,Math.round(h*.30));y+side<h-2;y+=step*2)for(let x=2;x+side<Math.min(w-2,w*.56);x+=step*2){
      const edges:[number,number,number,number]=[0,0,0,0];
      for(let n=2;n<10;n++){const d=Math.round(side*n/12);
        edges[0]+=Math.abs(at(x+d,y-2)-at(x+d,y+2));
        edges[1]+=Math.abs(at(x+d,y+side-2)-at(x+d,y+side+2));
        edges[2]+=Math.abs(at(x-2,y+d)-at(x+2,y+d));
        edges[3]+=Math.abs(at(x+side-2,y+d)-at(x+side+2,y+d));
      }
      const score=Math.min(...edges)/8;
      if(score>=9)candidates.push({x,y,width:side,height:side,score});
    }
  }
  candidates.sort((a,b)=>b.score-a.score);
  const slots:typeof candidates=[];
  for(const a of candidates){
    if(slots.some(b=>{
      const overlap=Math.max(0,Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y));
      return overlap/Math.min(a.width*a.height,b.width*b.height)>.35;
    }))continue;
    slots.push(a);if(slots.length>=40)break;
  }
  // A pair of unrelated decorative squares is insufficient: require a run of
  // three equally sized, equally spaced slots on the same baseline. Empty slots
  // participate in geometry and are excluded only after finding the row.
  const rows:typeof candidates[]=[];
  for(const a of slots){
    const row=slots.filter(b=>Math.abs(a.width-b.width)<a.width*.15&&Math.abs(a.y-b.y)<a.height*.15).sort((a,b)=>a.x-b.x);
    for(let i=0;i+2<row.length;i++){
      const first=row[i]!,second=row[i+1]!,third=row[i+2]!;
      const p=second.x-first.x,q=third.x-second.x;
      if(p>a.width*.9&&p<a.width*1.4&&Math.abs(p-q)<a.width*.18){rows.push(row);break;}
    }
  }
  if(!rows.length)return [];
  rows.sort((a,b)=>b.length-a.length||b.reduce((n,r)=>n+r.score,0)-a.reduce((n,r)=>n+r.score,0));
  const reference=rows[0]!,side=reference.reduce((n,r)=>n+r.width,0)/reference.length;
  const matched=new Set(rows.filter(row=>Math.abs(row[0]!.width-side)<side*.16).flat());
  return [...matched].filter(a=>occupiedSkillSlot(image,a))
    .sort((a,b)=>Math.abs(a.y-b.y)<side*.3?a.x-b.x:a.y-b.y)
    .slice(0,8).map(a=>({x:a.x/w,y:a.y/h,width:a.width/w,height:a.height/h}));
}
