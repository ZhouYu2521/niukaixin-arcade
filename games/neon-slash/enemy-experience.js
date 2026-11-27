export const ENEMY_EXPERIENCE=Object.freeze({deathDuration:3.8,fadeDuration:1.2,formDuration:.22,flightDuration:.65,absorbDuration:.24});
const clamp=t=>Math.max(0,Math.min(1,t));
export function enemyDeathDuration(enemy,atlas={}){return Math.max(ENEMY_EXPERIENCE.deathDuration,atlas[enemy.type]?.clips.death?.duration??0);}
export function enemyDeathAlpha(enemy,atlas={}){return enemy.hp>0?1:clamp((enemyDeathDuration(enemy,atlas)-enemy.deadTime)/ENEMY_EXPERIENCE.fadeDuration);}
export function createExperienceOrb(x,y,value){return {x,y,value,age:0};}
export function experienceOrbState(orb,targetX,targetY,age=orb.age){
 const cfg=ENEMY_EXPERIENCE,form=clamp(age/cfg.formDuration),t=clamp((age-cfg.formDuration)/cfg.flightDuration),u=t*t;
 const startY=orb.y-14,controlX=(orb.x+targetX)/2,controlY=Math.min(startY,targetY)-65;
 return {x:(1-u)**2*orb.x+2*(1-u)*u*controlX+u*u*targetX,
  y:age<cfg.formDuration?orb.y-14*Math.sin(form*Math.PI/2):(1-u)**2*startY+2*(1-u)*u*controlY+u*u*targetY,
  scale:(.35+.65*Math.sin(form*Math.PI/2))*(1-.35*u),progress:t};
}
export function restoreExperienceOrbs(raw){
 if(raw===undefined)return [];
 if(!Array.isArray(raw)||raw.length>240)return null;
 const end=ENEMY_EXPERIENCE.formDuration+ENEMY_EXPERIENCE.flightDuration;
 if(raw.some(o=>!o||![o.x,o.y,o.age].every(Number.isFinite)||o.age<0||o.age>end||!Number.isSafeInteger(o.value)||o.value<=0||o.value>1000000))return null;
 return raw.map(({x,y,value,age})=>({x,y,value,age}));
}
export function drawExperienceOrb(c,orb,targetX,targetY,camera=0){
 const state=experienceOrbState(orb,targetX,targetY),radius=orb.value>=100?8:6;
 c.save();c.fillStyle='#38e9ff';c.shadowColor='#25dfff';c.shadowBlur=12;
 if(state.progress>0)for(let i=5;i>0;i--){const age=orb.age-i*.025;if(age<ENEMY_EXPERIENCE.formDuration)continue;const p=experienceOrbState(orb,targetX,targetY,age);c.globalAlpha=(1-i/6)*.35;c.beginPath();c.arc(p.x-camera,p.y,radius*state.scale*(1-i/7),0,Math.PI*2);c.fill();}
 c.globalAlpha=1;c.translate(state.x-camera,state.y);c.scale(state.scale,state.scale);
 c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.fill();c.shadowBlur=0;c.strokeStyle='#99f7ff';c.lineWidth=1.3;c.stroke();
 c.fillStyle='#edffff';c.beginPath();c.arc(-1,-1,radius*.42,0,Math.PI*2);c.fill();
 c.strokeStyle=orb.value>=100?'#ff79d7':'#97faff';c.globalAlpha=.6*(1-state.progress);c.lineWidth=1;c.beginPath();c.arc(0,0,radius+4+Math.sin(orb.age*9)*1.3,0,Math.PI*2);c.stroke();c.restore();
}
export function drawExperienceAbsorption(c,fx,camera=0){
 const t=clamp(1-fx.life/ENEMY_EXPERIENCE.absorbDuration);
 c.save();c.globalAlpha=(1-t)*.8;c.strokeStyle='#95f9ff';c.shadowColor='#26dfff';c.shadowBlur=8;c.lineWidth=2*(1-t);c.beginPath();c.arc(fx.x-camera,fx.y,5+19*t,0,Math.PI*2);c.stroke();c.restore();
}
