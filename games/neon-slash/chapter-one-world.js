// Chapter-one scenery is deterministic; gameplay/loot RNG is never consumed here.
export const CHAPTER_ONE=['alley','commercial','crossroads','stronghold'];
const THEMES={alley:['后巷维修','SERVICE','#68dbe6'],commercial:['霓虹商区','MARKET','#f18bd1'],crossroads:['街区封锁','CHECKPOINT','#f0b56c'],stronghold:['废弃货场','DEPOT','#f59d74']};
const EXTRA={
 alley:[['relay',1220,535],['repair',2320,535],['relay',5600,535],['repair',8480,535],['relay',10820,535]],
 commercial:[['repair',1240,535],['relay',3520,535],['vendor',6540,535],['vendor',6672,535],['repair',9180,535],['relay',10800,535]],
 crossroads:[['breaker',380,535],['relay',2680,535],['repair',3740,535],['breaker',6927,535],['relay',8780,535],['repair',10100,535],['breaker',11180,535]],
 stronghold:[['breaker',421,535],['repair',2080,535],['relay',3820,535],['relay',7800,535],['breaker',8377,535],['repair',10080,535]]
};
const LABELS={crate:'补给箱',capacitor:'不稳定能量罐',relay:'街区配电箱',repair:'维修终端',vendor:'能量饮料机',breaker:'照明开关'};
export function chapterEntities(scene){
 if(!CHAPTER_ONE.includes(scene))return [];
 const out=[];
 for(let zone=0;zone<6;zone++){
  const base=zone*2044;
  for(const [slot,x,y,kind]of [[0,780,603,'crate'],[1,1550,547,zone%2?'capacitor':'crate']])out.push({id:`${scene}-${kind}-${zone}-${slot}`,kind,x:base+x,y,label:LABELS[kind],maxHP:kind==='crate'?40:55,hp:kind==='crate'?40:55,used:false});
 }
 for(const [i,[kind,x,y]]of EXTRA[scene].entries())out.push({id:`${scene}-${kind}-station-${i}`,kind,x,y,label:LABELS[kind],maxHP:0,hp:0,used:false,existing:kind==='vendor'||kind==='breaker'});
 return out;
}
export function createChapterWorld(scene,saved=null){
 if(!CHAPTER_ONE.includes(scene))return null;
 const world={scene,time:0,entities:chapterEntities(scene),pickups:[],effects:[],doorTargets:{}};
 if(saved){
  for(const entity of world.entities){const old=saved.entities.find(e=>e.id===entity.id);if(old){entity.hp=old.hp;entity.used=old.used;}}
  world.pickups=saved.pickups.map(p=>({...p,age:1}));world.doorTargets={...saved.doorTargets};
 }
 return world;
}
export function chapterSnapshot(world){return world?{scene:world.scene,entities:world.entities.map(({id,hp,used})=>({id,hp,used})),pickups:world.pickups.map(({id,x,y,kind,value})=>({id,x,y,kind,value})),doorTargets:{...world.doorTargets}}:null;}
export function validChapterSnapshot(saved,scene){
 if(saved==null)return true;
 if(!CHAPTER_ONE.includes(scene)||saved.scene!==scene||!Array.isArray(saved.entities)||!Array.isArray(saved.pickups)||saved.pickups.length>40)return false;
 const defs=chapterEntities(scene),ids=new Set();
 for(const e of saved.entities){if(!e||typeof e!=='object')return false;const def=defs.find(d=>d.id===e.id);if(!def||ids.has(e.id)||!Number.isFinite(e.hp)||e.hp<0||e.hp>def.maxHP||typeof e.used!=='boolean')return false;ids.add(e.id);}
 if(saved.entities.length!==defs.length)return false;
 const drops=new Set();
 for(const p of saved.pickups){if(!p||typeof p!=='object')return false;if(typeof p.id!=='string'||drops.has(p.id)||!defs.some(e=>p.id===e.id+'-drop')||!['health','energy'].includes(p.kind)||!Number.isFinite(p.value)||p.value<=0||p.value>45||!Number.isFinite(p.x)||p.x<0||p.x>12288||!Number.isFinite(p.y)||p.y<500||p.y>650)return false;drops.add(p.id);}
 if(!saved.doorTargets||Array.isArray(saved.doorTargets)||typeof saved.doorTargets!=='object'||Object.keys(saved.doorTargets).length>12)return false;
 return Object.entries(saved.doorTargets).every(([id,v])=>/^[\w-]{1,64}$/.test(id)&&[0,1].includes(v));
}
export function nearestChapterEntity(b){
 if(!b.chapterWorld||b.jump>5)return null;
 return b.chapterWorld.entities.filter(e=>!['crate','capacitor'].includes(e.kind)&&(!e.used||e.kind==='breaker')&&Math.abs(e.x-b.x)<110&&Math.abs(e.y-b.y)<85).sort((a,z)=>Math.hypot(a.x-b.x,a.y-b.y)-Math.hypot(z.x-b.x,z.y-b.y))[0]??null;
}
const effect=(w,kind,x,y,color)=>w.effects.push({kind,x,y,color,age:0,life:kind==='blast'?.65:.5});
function discharge(b,entity){
 const w=b.chapterWorld;effect(w,'blast',entity.x,entity.y-42,'#8cefff');
 for(const enemy of b.targetable){if(Math.hypot(enemy.x-entity.x,(enemy.y-entity.y)*1.6)>225)continue;b.damage(enemy,b.attackPower()*1.8,{hitPause:.075,sourceX:entity.x,pushDirection:Math.sign(enemy.x-entity.x)||1});if(!enemy.boss&&enemy.hp>0)enemy.stun=Math.max(enemy.stun??0,.65);}
}
function drop(w,e,kind,value){w.pickups.push({id:e.id+'-drop',x:e.x,y:e.y,kind,value,age:0});}
export function strikeChapterProps(b,range,lane,mult,{center=false,origin=b.x,facing=b.facing}={}){
 const w=b.chapterWorld;if(!w||b.jump>85)return 0;let hits=0;
 for(const e of w.entities){const dx=(e.x-origin)*facing;if(e.maxHP<=0||e.hp<=0||(center?Math.abs(dx)>range:dx< -35||dx>range)||Math.abs(e.y-b.y)>lane+12)continue;
  e.hp=Math.max(0,e.hp-Math.max(1,b.attackPower()*mult));effect(w,'chips',e.x,e.y-24,e.kind==='capacitor'?'#78eeff':'#edc796');hits++;
  if(e.hp===0){e.used=true;if(e.kind==='capacitor'){discharge(b,e);drop(w,e,'energy',22);}else drop(w,e,e.id.includes('-0-')?'health':'energy',e.id.includes('-0-')?25:18);}
 }
 return hits;
}
export function interactChapterEntity(b){
 if(b.run.mode!=='playing'||b.action||b.reaction||b.run.hp<=0)return false;
 const e=nearestChapterEntity(b);if(!e)return false;const w=b.chapterWorld;
 if(e.kind==='repair'){
  const needHP=b.run.hp<b.run.stats().maxHP,needEnergy=b.run.energy<100;
  if(!needHP&&!needEnergy){b.message('机体状态良好 · 维修终端可留待受损后使用');return true;}
  b.heal(45);b.run.energy=Math.min(100,b.run.energy+35);e.used=true;effect(w,'repair',e.x,e.y-44,'#8bffd5');b.message('维修完成 · 已修复生命并补充推进能量');
 }else if(e.kind==='vendor'){e.used=true;drop(w,e,'energy',30);effect(w,'repair',e.x,e.y-45,'#f4a9dd');b.message('能量饮料已出货 · 靠近拾取');
 }else if(e.kind==='relay'){e.used=true;discharge(b,e);b.message('电箱过载 · 近处敌人受到放电冲击');
 }else if(e.kind==='breaker'){const off=!w.entities.some(control=>control.kind==='breaker'&&control.used);for(const control of w.entities)if(control.kind==='breaker')control.used=off;effect(w,'repair',e.x,e.y-65,'#7de7ef');b.message(off?'街区照明已切断':'街区照明已恢复');}
 return true;
}
export function stepChapterWorld(b,dt){
 const w=b.chapterWorld;if(!w||b.run.mode!=='playing')return;w.time+=dt;
 for(const f of w.effects)f.age+=dt;w.effects=w.effects.filter(f=>f.age<f.life);
 for(const p of w.pickups){p.age+=dt;if(p.age<.35||b.jump>20)continue;const distance=Math.hypot(p.x-b.x,(p.y-b.y)*1.4);if(distance>110)continue;
  const need=p.kind==='health'?b.run.hp<b.run.stats().maxHP:b.run.energy<100;if(!need)continue;
  const t=1-Math.exp(-dt*10);p.x+=(b.x-p.x)*t;p.y+=(b.y-p.y)*t;
  if(Math.hypot(p.x-b.x,p.y-b.y)<24){if(p.kind==='health')b.heal(p.value);else b.run.energy=Math.min(100,b.run.energy+p.value);p.collected=true;effect(w,'repair',p.x,p.y-24,p.kind==='health'?'#9affcf':'#94efff');}
 }
 w.pickups=w.pickups.filter(p=>!p.collected);
}
export function chapterTheme(scene){return THEMES[scene]??THEMES.alley;}
export function chapterPrompt(b){const e=nearestChapterEntity(b);return e?`E · ${e.kind==='repair'?'维修机体':e.kind==='relay'?'过载放电':e.kind==='vendor'?'取能量饮料':e.used?'恢复照明':'切断照明'}`:'';}
