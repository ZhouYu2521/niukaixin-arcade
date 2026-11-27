// All normal enemies use the same budget, including chains and support units.
export const THREAT_RULES={melee:2,ranged:1,heavy:1,support:1,releaseGap:.28,heavyGap:.65,controlGrace:.8};
export function threatClass(p){return ['heal','barrier','mark'].includes(p.kind)?'support':['bullet','fan'].includes(p.kind)?'ranged':p.kind==='melee'?'melee':'heavy';}
// Wave sectors select entrances, not invisible movement walls. Ignore legacy
// arenaLeft/arenaRight in existing saves and the player's progression gate.
export function arenaBounds(){return [100,12000];}
export function visibleForAttack(b,e){return e.x>=(b.camera??0)-35&&e.x<=(b.camera??0)+1315;}
export function beginMobFrame(b,dt){
 b.mobDirector??={time:0,queues:{melee:[],ranged:[],heavy:[],support:[]},motion:{x:b.x,y:b.y,vx:0,vy:0,still:0},controlGrace:0,history:[]};
 const d=b.mobDirector;d.time+=dt;d.controlGrace=Math.max(0,d.controlGrace-dt);
 const m=d.motion,alpha=1-Math.exp(-dt*8),vx=(b.x-m.x)/Math.max(.001,dt),vy=(b.y-m.y)/Math.max(.001,dt);
 m.vx+=(vx-m.vx)*alpha;m.vy+=(vy-m.vy)*alpha;m.x=b.x;m.y=b.y;m.still=Math.hypot(m.vx,m.vy)<35?m.still+dt:0;
 d.history=d.history.filter(h=>d.time-h.time<10);
 for(const group of Object.keys(d.queues))d.queues[group]=d.queues[group].filter(id=>b.living.some(e=>e.id===id&&e.tactical?.requestAt>d.time-.12&&!e.ai&&e.stun<=0));
}
export function hasHeavyThreat(b){return b.living.some(e=>e.ai?.threatClass==='heavy'&&(e.ai.prep>0||e.t<(e.ai.lastRelease??0)+.16))||b.projectiles.some(p=>p.enemy&&p.threatClass==='heavy'&&p.life>0)||b.hazards.some(h=>h.damage!==undefined&&!h.done&&h.life>0);}
export function canStartThreat(b,e,p,profileFor){
 if(!b.mobDirector)beginMobFrame(b,0);
 const d=b.mobDirector,group=threatClass(p),s=e.tactical;
 if(!visibleForAttack(b,e)||(e.spawnGrace??0)>0)return false;
 if(group==='heavy'&&(d.controlGrace>0||b.enemyPull))return false;
 const queue=d.queues[group];if(!queue.includes(e.id))queue.push(e.id);s.requestAt=d.time;
 if(queue[0]!==e.id)return false;
 const active=b.living.filter(a=>a!==e&&a.ai&&((a.ai.prep??0)>0||a.t<(profileFor(a)?.times.at(-1)??0)+.16));
 if(active.filter(a=>threatClass(profileFor(a)??{})===group).length>=THREAT_RULES[group])return false;
 const bossBusy=b.enemies.some(a=>a.hp>0&&!a.entry&&a.boss&&(a.bossThreat||a.action.startsWith('attack')&&!a.attackDone));
 const bossReady=b.living.some(a=>a.boss&&!a.bossThreat&&!a.action.startsWith('attack')&&a.wait<=.1&&a.stun<=0&&Math.abs(a.x-b.x)<230&&Math.abs(a.y-b.y)<45);
 if((bossBusy||bossReady)&&['heavy','ranged'].includes(group))return false;
 const activeHeavy=active.some(a=>threatClass(profileFor(a)??{})==='heavy')||b.projectiles.some(a=>a.enemy&&a.threatClass==='heavy')||b.hazards.some(a=>a.damage!==undefined&&a.life>0&&!a.done);
 if(group==='heavy'&&activeHeavy)return false;
 const release=d.time+(p.prep??0)+p.times[0];
 if(d.lastRelease&&group!=='support'&&(group==='heavy'||d.lastRelease.group==='heavy')&&release-d.lastRelease.time<THREAT_RULES.heavyGap)return false;
 for(const a of active){const other=profileFor(a);if(!other||threatClass(other)==='support'||group==='support')continue;const gap=group==='heavy'||threatClass(other)==='heavy'?THREAT_RULES.heavyGap:THREAT_RULES.releaseGap;
  if(other.times.some((time,i)=>!a.ai.events.includes(i)&&Math.abs(release-(d.time+(a.ai.prep??0)+Math.max(0,time-a.t)))<gap))return false;
 }
 // A pending explosion and a new control attack must not guarantee a follow-up.
 if(group==='heavy'&&b.hazards.some(h=>h.damage!==undefined&&!h.done))return false;
 queue.shift();d.history.push({id:e.id,group,time:d.time,tactic:p.id??p.name});return true;
}
