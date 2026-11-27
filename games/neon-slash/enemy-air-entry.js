import {getScene} from './scene-levels.js';

const OUTDOORS=new Set(['alley','commercial','crossroads','stronghold']);
const GAP=280,DURATION=2.4,START_Y=-220;
const clamp=(n,a,z)=>Math.max(a,Math.min(z,n));
const finite=Number.isFinite;
const smooth=p=>p*p*(3-2*p);
function sector(b){
 const wave=b.run?.wave;if(!Number.isInteger(wave)||wave<0||wave>5)return null;
 const left=wave*2044+100,right=Math.min(wave*2044+1680,finite(b.limit)?b.limit:12000);
 return right>=left?{wave,left,right}:null;
}
function destination(b,arena,requested){
 if(!finite(b.x))return null;
 const camera=finite(b.camera)?b.camera:0,width=finite(b.viewWidth)&&b.viewWidth>=400?b.viewWidth:1280;
 const visibleLeft=Math.max(arena.left,camera+180),visibleRight=Math.min(arena.right,camera+width-180);
 const choose=(left,right)=>{
  if(left>right)return null;
  const wanted=clamp(finite(requested?.x)?requested.x:b.x+500,left,right);
  if(Math.abs(wanted-b.x)>=GAP)return wanted;
  const candidates=[left,right].filter(x=>Math.abs(x-b.x)>=GAP);
  return candidates.sort((a,z)=>Math.abs(a-wanted)-Math.abs(z-wanted))[0]??null;
 };
 const x=choose(visibleLeft,visibleRight)??choose(arena.left,arena.right);
 return x===null?null:{x,y:clamp(finite(requested?.y)?requested.y:585,550,620)};
}

// Chapter-one outdoor flight uses the drone's existing hover/walk clip. No
// humanoid jump pose or new source animation is synthesized here.
export function planAirEntrance(b,type,index,target){
 const scene=getScene(b.run?.scene),arena=sector(b);
 if(type!=='drone'||!OUTDOORS.has(b.run?.scene)||scene.indoor||!arena||!Number.isInteger(index)||index<0||index>40)return null;
 const landing=destination(b,arena,target);if(!landing)return null;
 return {version:1,mode:'air',sceneId:scene.id,type,index,boss:false,wave:arena.wave,arenaLeft:arena.left,arenaRight:arena.right,
  phase:'delay',delay:index*.3,elapsed:0,phaseTime:0,duration:DURATION,hidden:true,opacity:1,scale:1,
  target:landing,start:{x:landing.x,y:START_Y},side:landing.x<b.x?-1:1,
  shadow:{x:landing.x,y:landing.y,opacity:0}};
}

export function stepAirEntrance(b,e,dt){
 const en=e.entry;if(en?.mode!=='air')return false;
 let remaining=finite(dt)?Math.max(0,dt):0;en.elapsed+=remaining;en.opacity=1;
 e.ai=null;e.guard=false;e.action='walk';e.locomoting=false;
 if(en.phase==='delay'){
  const used=Math.min(remaining,Math.max(0,en.delay-en.phaseTime));en.phaseTime+=used;remaining-=used;en.hidden=true;
  if(en.phaseTime+1e-9<en.delay)return true;
  const arena={left:en.arenaLeft,right:en.arenaRight},landing=destination(b,arena,en.target);
  if(!landing)return true;
  en.target=landing;en.side=landing.x<b.x?-1:1;en.start={x:clamp(landing.x+en.side*110,arena.left,arena.right),y:START_Y};
  en.activatedCamera=finite(b.camera)?b.camera:0;en.phase='fly';en.phaseTime=0;en.hidden=false;
  en.shadow={x:landing.x,y:landing.y,opacity:0};e.x=en.start.x;e.y=en.start.y;e.t=0;e.walkTime=0;
 }
 const used=Math.min(remaining,Math.max(0,en.duration-en.phaseTime));en.phaseTime+=used;
 const p=clamp(en.phaseTime/en.duration,0,1),s=smooth(p);
 e.x=clamp(en.start.x+(en.target.x-en.start.x)*s+Math.sin(p*Math.PI)*en.side*35,en.arenaLeft,en.arenaRight);
 e.y=en.start.y+(en.target.y-en.start.y)*s;e.facing=Math.sign(b.x-e.x)||-en.side;
 e.walkTime=(e.walkTime??0)+used;e.t=e.walkTime;e.locomoting=used>0;en.shadow.opacity=.4*s;
 if(en.phaseTime+1e-9>=en.duration){
  e.x=en.target.x;e.y=en.target.y;e.entry=null;e.spawnGrace=.65;e.wait=Math.max(.65,finite(e.wait)?e.wait:0);
  e.t=0;e.walkTime=0;e.locomoting=false;e.action='walk';e.ai=null;e.guard=false;
 }
 return true;
}

export function validAirEntrance(en){
 if(!en||typeof en!=='object'||Array.isArray(en)||en.version!==1||en.mode!=='air'||en.type!=='drone'||en.boss!==false||!OUTDOORS.has(en.sceneId)||getScene(en.sceneId).indoor)return false;
 if(!Number.isInteger(en.index)||en.index<0||en.index>40||!Number.isInteger(en.wave)||en.wave<0||en.wave>5)return false;
 if(en.arenaLeft!==en.wave*2044+100||!finite(en.arenaRight)||en.arenaRight<en.arenaLeft||en.arenaRight>Math.min(12000,en.wave*2044+1680))return false;
 if(!['delay','fly'].includes(en.phase)||(!finite(en.delay)||en.delay<0||en.delay>60)||en.duration!==DURATION||en.opacity!==1||en.scale!==1||![-1,1].includes(en.side))return false;
 if(![en.elapsed,en.phaseTime].every(n=>finite(n)&&n>=0&&n<=86400)||en.phaseTime>(en.phase==='delay'?en.delay:en.duration)+1e-6)return false;
 if(en.hidden!==(en.phase==='delay'))return false;
 const validX=x=>finite(x)&&x>=en.arenaLeft&&x<=en.arenaRight;
 if(!en.target||!validX(en.target.x)||!finite(en.target.y)||en.target.y<550||en.target.y>620)return false;
 if(!en.start||!validX(en.start.x)||en.start.y!==START_Y||Math.abs(en.start.x-en.target.x)>110+1e-6)return false;
 if(!en.shadow||en.shadow.x!==en.target.x||en.shadow.y!==en.target.y||!finite(en.shadow.opacity)||en.shadow.opacity<0||en.shadow.opacity>.4)return false;
 if(en.phase==='delay')return en.start.x===en.target.x&&en.shadow.opacity===0&&en.activatedCamera===undefined;
 return finite(en.activatedCamera)&&en.activatedCamera>=0&&en.activatedCamera<=40000;
}
