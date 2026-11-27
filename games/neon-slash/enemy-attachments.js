import {enemyAnimationTime} from './enemy-locomotion.js?v=enemy-free-roam2-attack-pacing-30';
import {ENEMY_ATTACHMENTS} from './enemy-attachments-data.js';
import {enemyDisplay} from './enemy-display.js';
import {enemyHitDeformation} from './enemy-hit-deformation.js';

// Sample the same held atlas frame as Renderer.drawMob. Interpolating sockets
// between baked images would detach an effect from the visible weapon.
export function enemyAttachment(e,name,{time=enemyAnimationTime(e),action=e.action??'walk'}={}){
 const actor=ENEMY_ATTACHMENTS[e.type];
 const clip=actor?.clips[action]??actor?.clips.walk;
 if(!clip)return {x:e.x,y:e.y};
 const duration=clip.times.at(-1),t=action==='walk'?time%duration:Math.min(duration,Math.max(0,time));
 let index=clip.times.findLastIndex(v=>v<=t+1e-8);if(index<0)index=0;
 const [px,py]=(clip.sockets[name]??clip.sockets.torso)[index];
 const scale=enemyDisplay(e.type,e.boss).scale,mirror=e.facing/actor.baseFacing,d=enemyHitDeformation(e);
 const x=px*scale*mirror,y=py*scale;
 return {x:e.x+x*d.scaleX+y*d.shear,y:e.y-(e.held>0?85:0)+y*d.scaleY,frame:index};
}
export function enemyEmitterName(kind){
 return ['bomb','bombs','mine'].includes(kind)?'release':kind==='hook'?'tip':kind==='wave'||kind==='slam'?'impact':kind==='heal'||kind==='barrier'?'emitter':'muzzle';
}
export function enemyEmitter(e,kind,options){return enemyAttachment(e,enemyEmitterName(kind),options);}

// Collision uses floor lanes; drawing projects the projectile from the weapon
// height to its aimed body height without changing those lane hit tests.
export function projectileVisualHeight(p){
 const t=Math.min(1,(p.traveled??0)/Math.max(1,p.aimDistance??1));
 return (p.launchHeight??p.height??95)*(1-t)+(p.targetHeight??p.height??95)*t;
}
export function attachedEffectPoint(f,b,end=false){
 const id=end?f.targetId:f.ownerId,name=end?(f.targetSocket??'torso'):f.socket;
 const actor=b?.living?.find(e=>e.id===id);
 if(actor&&name&&(!f.action||end||actor.action===f.action))return enemyAttachment(actor,name);
 return {x:end?f.endX:f.x,y:end?f.endY:f.y};
}
