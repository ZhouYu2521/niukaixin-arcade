export const ENEMY_HIT_DEFORMATION=Object.freeze({duration:.24,compression:.11,stretch:.05,lean:.018,rebound:.22,armoredScale:.8,bossScale:.7,heavyScale:1.25});
const smooth=t=>t*t*(3-2*t);
export function startEnemyHitDeformation(e,direction,{broken=false,heavy=false}={}){
 const cfg=ENEMY_HIT_DEFORMATION;
 // Restart a bounded pulse; rapid hits never accumulate scale or shear.
 e.hitDeformation={elapsed:0,direction:Number.isFinite(direction)?Math.sign(direction):0,strength:(broken?1:cfg.armoredScale)*(e.boss?cfg.bossScale:1)*(heavy?cfg.heavyScale:1)};
}
export function stepEnemyHitDeformation(e,dt){
 const pulse=e.hitDeformation;if(!pulse)return;
 pulse.elapsed+=Math.max(0,dt);
 if(pulse.elapsed>=ENEMY_HIT_DEFORMATION.duration)e.hitDeformation=null;
}
export function enemyHitDeformation(e){
 const pulse=e.hitDeformation,cfg=ENEMY_HIT_DEFORMATION;
 if(!pulse)return {scaleX:1,scaleY:1,shear:0};
 const t=Math.max(0,Math.min(1,pulse.elapsed/cfg.duration));
 const wave=t<.65?1-(1+cfg.rebound)*smooth(t/.65):-cfg.rebound*(1-smooth((t-.65)/.35));
 const amount=wave*pulse.strength;
 // Foot origin remains fixed. Negative shear leans a raised torso toward
 // the world-space hit direction, independently of sprite facing/mirroring.
 return {scaleX:1-cfg.compression*amount,scaleY:1+cfg.stretch*amount,shear:-pulse.direction*cfg.lean*amount};
}
