// Combat events name the actual recipient. Projectile endpoints are sampled as units move.
import {placeKangaskhanChild} from './kanto/imprint-child.js';
const childUrl=new URL('./kanto/kangaskhan-child.png',import.meta.url).href;
const sheetKeys={
  1:['1-overgrow',{heal:'1-heal'}],4:['4-blaze',{hit:'4-ember'}],7:['7-torrent',{hit:'7-jet'}],
  10:['10-scales'],13:['13-venom'],16:['16-hawkeye',{assist:'16-gust'}],19:['19-retreat'],
  21:['21-peck'],23:['23-coil'],25:['25-static',{control:'25-numb'}],27:['27-sandveil'],
  29:['29-barb',{poison:'13-venom',tick:'13-venom',contact:'115-follow'}],
  32:['32-sheer'],35:['35-ward'],37:['37-dawn',{extend:'37-sunlit'}],39:['39-lullaby'],
  41:['41-echo',{mark:'41-trace',heal:'1-heal'}],43:['43-leafspeed'],46:['46-spores'],
  48:['48-facets',{boost:'32-sheer',break:'48-psywave'}],50:['50-sandpit'],52:['52-collect'],54:['54-clear'],
  56:['56-defy',{control:'56-break'}],58:['58-guard'],60:['60-absorb',{heal:'60-heal'}],
  63:['63-blink',{shield:'63-shield'}],66:['66-hit'],69:['69-berry',{heal:'69-heal'}],
  72:['72-cloud',{poison:'72-poison',boost:'72-needle'}],74:['74-rock',{heal:'74-heal'}],
  77:['77-hoof',{zone:'77-trail'}],79:['79-regen'],81:['81-pull'],83:['83-stance'],
  84:['84-speed'],86:['86-rinse',{heal:'86-heal'}],88:['88-flinch'],90:['90-shard'],
  92:['92-seal'],95:['95-shield',{break:'95-chip'}],96:['96-sleep',{heal:'96-feed'}],
  98:['98-crack',{boost:'98-claw',shield:'98-claw'}],100:['100-blast'],102:['102-harvest',{reward:'102-fruit'}],
  104:['104-bone'],106:['106-spring',{control:'107-knuckle'}],107:['107-knuckle'],
  108:['108-coil',{heal:'108-mend'}],109:['109-seal'],111:['111-ward'],113:['113-flinch'],
  114:['114-root',{heal:'114-mend'}],115:['115-follow'],116:['116-sight',{boost:'107-knuckle'}],
  118:['118-current'],120:['120-cleanse'],122:['122-filter'],123:['123-blade'],
  124:['124-dream',{break:'124-slow'}],125:['125-arc',{boost:'125-charge'}],
  126:['126-fire-ring',{burn:'136-flash-fire'}],127:['127-break'],128:['128-crash'],
  129:['129-intimidate'],131:['131-ward',{control:'131-tide'}],132:['132-mimic'],
  133:['133-adapt'],134:['134-melt',{heal:'134-heal'}],135:['135-relay',{hit:'125-arc'}],
  136:['136-flash-fire'],137:['137-download'],138:['138-shell',{heal:'138-heal'}],
  140:['140-feed'],142:['142-hunt',{mark:'142-mark'}],143:['143-insulate',{heal:'134-heal'}],
  144:['144-frost',{weather:'144-snow',control:'124-slow',freeze:'144-frost'}],145:['145-storm'],
  146:['146-ember',{heal:'146-revive'}],147:['147-scales'],150:['150-rebuke'],151:['151-resonate',{shield:'111-ward',heal:'151-heal',boost:'151-heal',break:'115-follow'}]
};
const sourceBoosts=new Set([1,4,7,19,27,32,37,43,56,83,84,106,118,133,137]);
export function preloadImprintSheets(ids){
  for(const id of ids){
    const entry=sheetKeys[id];if(!entry)continue;
    for(const key of Object.keys(imprintSheetIndex))if(key.startsWith(id+'-'))imprintSheets.load(key);
    for(const key of [entry[0],...Object.values(entry[1]??{})])imprintSheets.load(key);
  }
}
function stamp(player,key,point,t,options={}){
  const data=imprintSheetIndex[key];if(!data)return;
  const age=Math.min(.999,Math.max(0,t))*data.frames/data.fps;
  player.draw(key,point.x,point.y,age,{...options,scale:2.5*(options.scale??1)});
}
function between(a,b,u,height=0){
  return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u-height*Math.sin(u*Math.PI)};
}
export function paintImprintEvent(player,event,t,owner,affected,trigger,impact){
  const {id,phase}=event,entry=sheetKeys[id];if(!entry)return;
  const from=owner.body??owner,to=affected.body??affected,cause=trigger.body??trigger;
  let key=entry[1]?.[phase]??entry[0];
  if(id===88&&phase==='control'&&event.affected.familySlow?.until>event.affected.imprintClock&&!(event.affected.flinchUntil>event.affected.imprintClock))key='88-slow';
  if(id===92&&phase==='control'&&!event.affected.skillLock)key='92-slow';
  if(id===104){
    const turn=phase==='return-only'?to:cause;
    const p=t<.40?between(from,turn,t/.40,28):t<impact?between(turn,to,(t-.40)/(impact-.40)):between(to,from,(t-impact)/(1-impact));
    stamp(player,key,p,t*2%1);return;
  }
  if(id===115){
    const facing=Math.sign(to.x-from.x)||1;
    const hop=t<impact?t*.52/impact:.52+(t-impact)*.48/(1-impact);
    if(!event.child){
      event.child=document.createElement('div');
      event.child.style.backgroundImage='url("'+childUrl+'")';
      event.layer.append(event.child);
    }
    placeKangaskhanChild(event.child,hop,from.x+8*facing,owner.y-5,to.x-3*facing,affected.y-4,2);
    if(t>=impact)stamp(player,'107-knuckle',to,(t-impact)/(1-impact));return;
  }
  if(key==='13-venom'||key==='72-poison')return; // The target's poison layer owns this status.
  if(id===145&&phase==='weather')return; // Rain is shown by the field weather layer.
  if(phase==='zone')return; // The zone layer follows the combat lifetime and radius.
  let point=phase==='boost'&&sourceBoosts.has(id)?from:to;
  if(id===124&&phase==='break')point=cause;
  if(id===111&&phase==='shield'&&event.owner===event.affected)key='111-rod';
  if(id===90&&phase==='hit'&&t>=impact)key='90-shatter';
  if(id===37||id===118)point=from;
  const flying=phase==='hit'&&[29,90,123,132,135].includes(id);
  if(flying&&t<impact){
    stamp(player,key,between(from,to,t/impact,id===90?14:0),t/impact,{scale:.67,flip:to.x<from.x});return;
  }
  // A queued strike owns its impact clock; its flash starts exactly when damage lands.
  if(event.queued&&t<impact){
    if(id===145)stamp(player,key,{x:to.x,y:to.y-56},.18*t/impact);
    return;
  }
  const u=event.queued?Math.max(0,(t-impact)/(1-impact)):t;
  if(id===145)point={x:to.x,y:to.y-56};
  if(id===96&&phase==='heal')point=to;
  if(id===116&&phase==='mark')point={x:to.x+25,y:to.y-12};
  if(id===142&&phase==='mark')point={x:to.x-25,y:to.y-12};
  stamp(player,key,point,id===145?.20+.8*u:u);
}
