export const HEALTH_BAR_TWEEN=Object.freeze({duration:.16,trailDelay:.06,trailDuration:.52,deathFade:.10});
const clamp=x=>Math.max(0,Math.min(1,x));
const outCubic=u=>1-(1-clamp(u))**3;
const inOutCubic=u=>{u=clamp(u);return u<.5?4*u*u*u:1-(-2*u+2)**3/2;};
const mix=(a,b,u)=>u<=0?a:u>=1?b:a+(b-a)*u;
function sample(s,time){
 const cfg=HEALTH_BAR_TWEEN,age=Math.max(0,time-s.at);
 const ratio=mix(s.from,s.target,outCubic(age/cfg.duration));
 const trailRatio=s.damage?Math.max(ratio,mix(s.trailFrom,s.target,inOutCubic((age-cfg.trailDelay)/cfg.trailDuration))):ratio;
 const alpha=s.target>0?1:s.visible?1-outCubic((age-cfg.trailDelay-cfg.trailDuration)/cfg.deathFade):0;
 return {ratio,trailRatio,alpha};
}
// Rendering state stays outside enemies and saves. Object keys also prevent a
// new enemy with a reused ID from inheriting another enemy's transition.
export class EnemyHealthBarAnimator{
 constructor(){this.states=new WeakMap();}
 sample(enemy,time=0){
  const target=clamp(enemy.hp/enemy.maxHP);let s=this.states.get(enemy);
  if(!s){s={from:target,trailFrom:target,target,at:time,damage:false,visible:target>0};this.states.set(enemy,s);}
  else if(target!==s.target){
   const current=sample(s,time);
   s={from:current.ratio,trailFrom:current.trailRatio,target,at:time,damage:target<s.target,visible:s.visible||target>0};this.states.set(enemy,s);
  }
  return sample(s,time);
 }
}
