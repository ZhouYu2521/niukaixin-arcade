// Opt-in chapter-one arrivals. Existing saves and other chapters keep their routes.
export const ENTRY_SPACING=Object.freeze({globalGap:.95,routeGap:1.8,step:1.15,minGap:280});
const clamp=(v,a,z)=>Math.max(a,Math.min(z,v));
export function spreadEntrance(b,en,index){
 if(!en)return en;
 en.spread={version:1,wave:b.run.wave,slot:index};
 en.delay=Math.max(en.delay,index*ENTRY_SPACING.step);
 if(en.mode==='door')en.target.y=index%2?620:550;
 return en;
}
function route(en){return en.mode==='door'?'door:'+en.doorId:en.mode==='vault'?'vault:'+en.wall.supportX:en.mode==='edge'?'edge:'+en.side:'air';}
export function mayReleaseEntrance(b,e){
 const en=e.entry;if(!en?.spread)return true;
 const t=b.run.time??0,key=route(en);
 for(const other of b.enemies){
  if(other===e||other.hp<=0||other.entranceWave!==en.spread.wave)continue;
  const released=other.entranceReleasedAt;if(!Number.isFinite(released))continue;
  if(t-released<ENTRY_SPACING.globalGap-1e-8)return false;
  if(other.entranceRoute===key&&t-released<ENTRY_SPACING.routeGap-1e-8)return false;
  if(en.mode==='door'&&other.entry?.doorId===en.doorId&&other.entry.phase!=='delay')return false;
  if(en.mode==='vault'&&other.entry?.mode==='vault'&&other.entry.phase!=='delay')return false;
 }
 return true;
}
export function recordEntranceRelease(b,e){e.entranceReleasedAt=b.run.time??0;e.entranceWave=e.entry.spread.wave;e.entranceRoute=route(e.entry);}
export function spreadEdgeTarget(b,e,en,{lower,upper}){
 const left=b.camera??0,width=b.viewWidth??1280,slot=en.spread.slot;
 const min=Math.max(lower,left+180),max=Math.min(upper,left+width-180);
 const lo=min<=max?min:lower,hi=min<=max?max:upper;
 const wanted=left+(en.side<0?220+Math.floor(slot/2)*110:width-220-Math.floor(slot/2)*110);
 const lanes=[550,620,585],candidates=[];
 for(const offset of [0,160,-160,320,-320,480,-480])for(let k=0;k<lanes.length;k++){
  const x=clamp(wanted+offset,lo,hi),y=lanes[(slot+k)%lanes.length];
  if(Math.abs(x-b.x)<ENTRY_SPACING.minGap)continue;
  let score=Math.abs(x-wanted)*.15+k*8+((x-b.x)*en.side<ENTRY_SPACING.minGap?2000:0);
  for(const other of b.enemies){
   if(other===e||other.hp<=0||other.entry?.hidden)continue;
   const p=other.entry?.target??other,dx=Math.abs(x-p.x),dy=Math.abs(y-p.y);
   if(dx<175&&dy<55)score+=(175-dx)*5+(55-dy)*2;
  }
  candidates.push({x,y,score});
 }
 const target=candidates.sort((a,z)=>a.score-z.score)[0]??{x:Math.abs(lo-b.x)>Math.abs(hi-b.x)?lo:hi,y:lanes[slot%3]};en.side=Math.sign(target.x-b.x)||en.side;return target;
}
export function validEntrySpread(en){
 const s=en?.spread;return s===undefined||!!s&&s.version===1&&Number.isInteger(s.wave)&&s.wave>=0&&s.wave<=5&&Number.isInteger(s.slot)&&s.slot>=0&&s.slot<=40;
}
