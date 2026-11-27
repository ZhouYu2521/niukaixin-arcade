import {WORLD_BOUNDS,boundedWorldX} from './world-bounds.js?v=corner-hit-1';
export const ENEMY_KNOCKBACK=Object.freeze({light:9,heavy:16,bossScale:.65,duration:.12,minX:WORLD_BOUNDS.left,maxX:WORLD_BOUNDS.right});
const ease=t=>1-(1-t)**3;
export function startEnemyKnockback(e,direction,heavy=false){
 const sign=Math.sign(direction);
 if(!Number.isFinite(sign)||sign===0||e.held>0)return;
 e.knockback={direction:sign,distance:(heavy?ENEMY_KNOCKBACK.heavy:ENEMY_KNOCKBACK.light)*(e.boss?ENEMY_KNOCKBACK.bossScale:1),elapsed:0};
}
export function stepEnemyKnockback(e,dt){
 if(e.held>0){e.knockback=null;return false;}
 const k=e.knockback;if(!k)return false;
 const before=k.elapsed/ENEMY_KNOCKBACK.duration;
 k.elapsed=Math.min(ENEMY_KNOCKBACK.duration,k.elapsed+Math.max(0,dt));
 const after=k.elapsed/ENEMY_KNOCKBACK.duration;
 e.x=boundedWorldX(e.x,k.direction*k.distance*(ease(after)-ease(before)));
 if(k.elapsed>=ENEMY_KNOCKBACK.duration)e.knockback=null;
 return true;
}
