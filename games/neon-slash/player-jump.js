import {emitCombatSound} from './combat-audio-events.js?v=combat-audio-1';
export const PLAYER_JUMP=Object.freeze({height:142.5,duration:.72,cost:20,maxEnergy:100,hoverDrain:18,regen:8,regenDelay:.8,hoverStart:.36,hoverBlend:.12,fallDuration:.36});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=v=>{const t=clamp(v,0,1);return t*t*(3-2*t);};
const state=()=>({phase:'ground',held:false,elapsed:0,hoverTime:0,hoverHeight:0,fallTime:0,fallHeight:0,empty:false});
// 每层核心使满能量起跳后的悬停续航增加2秒；基础悬停无需核心。
export function jumpHoverDrain(run){return (PLAYER_JUMP.maxEnergy-PLAYER_JUMP.cost)/((PLAYER_JUMP.maxEnergy-PLAYER_JUMP.cost)/PLAYER_JUMP.hoverDrain+2*Math.max(0,run.stacks('flight')));}
export function resetPlayerJump(b){const held=b.jumpState?.held??false;b.jumpState={...state(),held};b.jump=0;b.jumpTime=0;}
export function stepPlayerJump(b,dt,input={}){
 const r=b.run,s=b.jumpState??=state(),held=!!input.jump,pressed=held&&!s.held;s.held=held;
 r.energy=Number.isFinite(r.energy)?clamp(r.energy,0,100):100;
 r.energyRegenDelay=Number.isFinite(r.energyRegenDelay)?clamp(r.energyRegenDelay,0,.8):0;
 if(b.reaction||r.hp<=0){resetPlayerJump(b);return;}
 let remaining=Math.max(0,dt);
 const recover=(time,ground=false)=>{const waiting=Math.min(time,r.energyRegenDelay);r.energyRegenDelay=Math.max(0,r.energyRegenDelay-time);if(ground)r.energy=Math.min(PLAYER_JUMP.maxEnergy,r.energy+Math.max(0,time-waiting)*PLAYER_JUMP.regen);};
 if(s.phase==='ground'&&pressed&&!b.action){
  if(r.energy+1e-9>=PLAYER_JUMP.cost){r.energy=Math.max(0,r.energy-PLAYER_JUMP.cost);Object.assign(s,state(),{phase:'jump',held});emitCombatSound(b,'jet');r.energyRegenDelay=PLAYER_JUMP.regenDelay;}
  else b.message?.('能量不足 · 跳跃需要20点');
 }
 const fall=()=>{s.phase='fall';s.fallTime=0;s.fallHeight=b.jump;};
 for(let guard=0;remaining>1e-9&&guard<8;guard++){
  if(s.phase==='ground'){b.jump=0;b.jumpTime=0;recover(remaining,true);break;}
  if(s.phase==='jump'){
   const hover=held&&!b.action&&s.elapsed<=PLAYER_JUMP.hoverStart+1e-9&&r.energy>1e-9;
   if(hover&&s.elapsed>=PLAYER_JUMP.hoverStart-1e-9){s.phase='hover';s.hoverTime=0;s.hoverHeight=b.jump;continue;}
   const end=hover?PLAYER_JUMP.hoverStart:PLAYER_JUMP.duration,used=Math.min(remaining,Math.max(0,end-s.elapsed));
   s.elapsed+=used;remaining-=used;r.energyRegenDelay=PLAYER_JUMP.regenDelay;b.jump=PLAYER_JUMP.height*Math.sin(Math.PI*clamp(s.elapsed/PLAYER_JUMP.duration,0,1));b.jumpTime=s.elapsed;
   if(s.elapsed>=PLAYER_JUMP.duration-1e-9){emitCombatSound(b,'land');s.phase='ground';b.jump=0;b.jumpTime=0;}
  }else if(s.phase==='hover'){
   const drain=jumpHoverDrain(r);
   if(!held||b.action||r.energy<=1e-9){s.empty=r.energy<=1e-9;fall();continue;}
   const used=Math.min(remaining,r.energy/drain);
   s.hoverTime+=used;remaining-=used;r.energy=Math.max(0,r.energy-used*drain);r.energyRegenDelay=PLAYER_JUMP.regenDelay;
   b.jump=s.hoverHeight+(PLAYER_JUMP.height-s.hoverHeight)*smooth(s.hoverTime/PLAYER_JUMP.hoverBlend);b.jumpTime=s.elapsed+s.hoverTime;
   if(r.energy<=1e-9){s.empty=r.energy<=1e-9;fall();}
  }else if(s.phase==='fall'){
   const duration=PLAYER_JUMP.fallDuration*Math.sqrt(Math.max(.01,s.fallHeight/PLAYER_JUMP.height)),used=Math.min(remaining,Math.max(0,duration-s.fallTime));
   s.fallTime+=used;remaining-=used;if(s.empty)recover(used);else r.energyRegenDelay=PLAYER_JUMP.regenDelay;b.jump=s.fallHeight*(1-(s.fallTime/duration)**2);b.jumpTime+=used;
   if(s.fallTime>=duration-1e-9){emitCombatSound(b,'land');s.phase='ground';b.jump=0;b.jumpTime=0;}
  }
 }

}
export function jumpJetStrength(b){
 if(b.jump<=0||b.reaction||b.run.hp<=0)return 0;
 const s=b.jumpState;if(!s)return .5;
 if(s.phase==='hover')return .8;
 if(s.phase==='fall')return s.empty?0:.18;
 return s.elapsed<.36?1-.35*s.elapsed/.36:.18;
}
export function validPlayerJumpSnapshot(stage){
 if(stage.jump!==undefined&&(!Number.isFinite(stage.jump)||stage.jump<0||stage.jump>PLAYER_JUMP.height+1e-6))return false;
 if(stage.jumpTime!==undefined&&(!Number.isFinite(stage.jumpTime)||stage.jumpTime<0||stage.jumpTime>86400))return false;
 const s=stage.jumpState;if(s==null)return true;
 return ['ground','jump','hover','fall'].includes(s.phase)&&typeof s.held==='boolean'&&typeof s.empty==='boolean'&&['elapsed','hoverTime','hoverHeight','fallTime','fallHeight'].every(k=>Number.isFinite(s[k])&&s[k]>=0&&s[k]<=86400)&&s.elapsed<=.720001&&s.hoverHeight<=PLAYER_JUMP.height+1e-6&&s.fallHeight<=PLAYER_JUMP.height+1e-6;
}
