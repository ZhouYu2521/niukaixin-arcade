import {MOB_BEHAVIORS} from './enemy-behaviors.js';

// QA inspection scenarios only. Campaign rosters and entrance planning remain
// owned by their normal runtime; every actor is scheduled through that planner.
export const ROSTER_GROUPS=Object.freeze([
 Object.freeze({id:'light',name:'轻装突入',types:Object.freeze(['pipe','dual','drone']),description:'钢管、双刀从地面依次进入，无人机使用独立空中航线。'}),
 Object.freeze({id:'frontline',name:'重装前线',types:Object.freeze(['shield','charger','hammer']),description:'盾卫、冲撞与重锤从真实街道通道步入，保留各自移动速度。'}),
 Object.freeze({id:'rear',name:'后排支援',types:Object.freeze(['gunner','bomber','hook','repair']),description:'枪手、投弹、链钩与维修从街道依次到场。'}),
]);
const SCENARIOS=new Set(['entry-wall','entry-roster',...ROSTER_GROUPS.map(g=>'entry-'+g.id)]);
const INSPECTION_WAIT=999;

export function populateEntranceShowcase(b,id){
 if(!SCENARIOS.has(id))return null;
 const wall=id==='entry-wall',groups=id==='entry-roster'?ROSTER_GROUPS:id==='entry-wall'?[ROSTER_GROUPS[0]]:ROSTER_GROUPS.filter(g=>id==='entry-'+g.id);
 b.run.scene=wall?'alley':'crossroads';b.run.wave=0;
 b.x=wall?800:100;b.y=638;b.camera=wall?700:0;b.waveStarted=true;b.clear=false;
 const rows=[],actors=[];
 const add=(type,delay,group,index)=>{
  // Never construct an entry or teleport a live actor here. Entrance mode,
  // physical start and path are all provided by the real scene planner.
  const e=b.spawnReinforcement(type,wall?1280:1060,585+(index%3-1)*22,{wait:INSPECTION_WAIT,qaEntranceInspection:true});
  if(!e?.entry)throw Error('Entrance showcase requires a scene-planned entry: '+type);
  e.wait=INSPECTION_WAIT;e.qaEntranceInspection=true;
  e.entry.delay=delay;
  // All street entrants use the visible right-hand approach. Sky and wall
  // trajectories keep the side chosen by their own planner.
  if(e.entry.mode==='edge')e.entry.side=1;
  const slot=actors.length;
  e.qaInspectionLabel=e.name;
  e.qaInspectionTarget=wall?{x:700+[220,480,740,1000][slot],y:type==='drone'?550:585}:{x:200+(slot%5)*220+(id==='entry-roster'&&slot>=5?90:0),y:slot<5?550:638};
  actors.push(e);
  rows.push({type,group:group.id,groupName:group.name,delay:e.entry.delay,mode:e.entry.mode,enemyId:e.id});
 };
 if(wall){
  ['pipe','dual','pipe','drone'].forEach((type,i)=>add(type,.5+i*1.5,ROSTER_GROUPS[0],i));
 }else{
  let delay=.5,index=0;
  for(const group of groups){
   for(const type of group.types){add(type,delay,group,index++);delay+=1.8;}
   delay+=1.4;
  }
 }
 const description=wall?'矮墙队列：钢管 → 双刀 → 钢管从同一段真实矮墙错峰翻入，无人机沿空中航线进入。':'十字路口入口检阅：'+groups.map(g=>g.name+'（'+g.types.length+'只）').join(' → ')+'。';
 const result={id,inspection:true,title:wall?'矮墙与空中突入':id==='entry-roster'?'十种小怪分组入场':groups[0].name+'入场',description,inspectionNotice:'QA 入场检阅：敌人暂缓攻击，方便完整查看后续队列。',scene:b.run.scene,wave:0,camera:b.camera,groups:groups.map(g=>({id:g.id,name:g.name,types:[...g.types]})),roster:rows,enemyIds:actors.map(e=>e.id),count:actors.length,lastDelay:Math.max(0,...rows.map(r=>r.delay))};
 b.qaEntranceInspection=result;
 return result;
}

// Called after Battle.step. Save the last displayed position so the ordinary
// non-attacking AI approach performed inside that step cannot overwrite this
// QA walk route. Every displayed displacement is bounded by walkSpeed × dt.
export function stepEntranceShowcase(b,dt){
 const show=b.qaEntranceInspection;if(!show?.inspection||b.run.mode!=='playing')return;
 const seconds=Number.isFinite(dt)?Math.max(0,dt):0;
 b.camera=show.camera;
 for(const e of b.enemies){
  if(!e.qaEntranceInspection)continue;
  e.wait=INSPECTION_WAIT;e.ai=null;e.guard=false;
  if(e.entry)continue;
  const target=e.qaInspectionTarget;if(!target)continue;
  const state=e.qaInspectionMotion??={x:e.x,y:e.y,walkTime:e.walkTime??0};
  const dx=target.x-state.x,dy=target.y-state.y,distance=Math.hypot(dx,dy*1.6),speed=MOB_BEHAVIORS[e.type]?.speed??108;
  const used=Math.min(seconds,distance/speed),fraction=distance>1e-8?Math.min(1,speed*used/distance):1;
  state.x+=dx*fraction;state.y+=dy*fraction;
  const moving=distance>1e-6&&used>0;
  if(moving){state.walkTime+=used;if(Math.abs(dx)>.1)e.facing=Math.sign(dx);}
  else e.facing=-1;
  e.x=state.x;e.y=state.y;e.action='walk';e.walkTime=state.walkTime;e.t=state.walkTime;e.locomoting=moving;
  e.qaInspectionReady=Math.hypot(e.x-target.x,e.y-target.y)<1e-6;
  if(e.tactical)e.tactical.state='inspection';
 }
}
