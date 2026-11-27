import {WORLD_BOUNDS} from './world-bounds.js?v=corner-hit-1';
import {enemyDisplay} from './enemy-display.js';
export const ENEMY_REENTRY=Object.freeze({distance:1500,width:1280,padding:80,minPlayerGap:600,maxCameraLag:200,cooldown:4,grace:.65});
const clamp=(n,a,z)=>Math.max(a,Math.min(z,n));
// Include the entire atlas cell, not just the body centre: no visible weapon or
// armour fragment may disappear when an enemy is moved to a nearer arrival.
export function enemyViewRadius(b,e){const actor=b.atlas?.[e.type],scale=enemyDisplay(e.type,e.boss).scale;return Math.max(actor?.anchor?.[0]??224,(actor?.cell?.[0]??448)-(actor?.anchor?.[0]??224))*scale;}
export function offscreenReentryPoint(b,e){
 const cfg=ENEMY_REENTRY,camera=b.camera??0,width=b.viewWidth??cfg.width;
 if(e.hp<=0||e.boss||e.type==='tiequan'||e.entry||e.ai||e.stun>0||e.held>0||e.knockback||e.action!=='walk'||e.reentryCooldown>0)return null;
 if(Math.abs(e.x-b.x)<cfg.distance||b.x<camera||b.x>camera+width)return null;
 const follow=clamp(b.x-460,0,11008);if(Math.abs(camera-follow)>cfg.maxCameraLag)return null;
 const radius=enemyViewRadius(b,e),oldSide=e.x+radius<camera?-1:e.x-radius>camera+width?1:0;
 if(!oldSide)return null;
 const candidates=[];
 for(const side of [oldSide,-oldSide])for(const offset of [0,96,192])for(const y of [550,585,620]){
  const x=(side<0?camera:camera+width)+side*(radius+cfg.padding+offset);
  if(x<WORLD_BOUNDS.left||x>WORLD_BOUNDS.right||Math.abs(x-b.x)<cfg.minPlayerGap)continue;
  let score=(side===oldSide?0:500)+offset*.12+Math.abs(y-e.y)*.2;
  for(const other of b.enemies??[]){if(other===e||other.hp<=0||other.entry?.hidden)continue;const dx=Math.abs(x-other.x),dy=Math.abs(y-other.y);if(dx<130&&dy<32)score+=(130-dx)*8+(32-dy)*4;}
  candidates.push({x,y,side,score});
 }
 return candidates.sort((a,z)=>a.score-z.score)[0]??null;
}
