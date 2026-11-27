import {DAMAGE_NUMBER_FONT} from './damage-numbers.js';
export const EXPERIENCE_TOAST=Object.freeze({duration:.72,fontSize:21,rise:26,fadeStart:.4});
const clamp=t=>Math.max(0,Math.min(1,t));
const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
export function createExperienceToast(x,y){return {kind:'xp',text:'EXP',x,y,life:EXPERIENCE_TOAST.duration,duration:EXPERIENCE_TOAST.duration};}
export function experienceToastState(f){
 const age=Math.max(0,f.duration-f.life),t=clamp(age/f.duration);
 const scale=age<.07?.8+.36*smooth(age/.07):age<.19?1.16-.16*smooth((age-.07)/.12):1;
 return {x:f.x,y:f.y-EXPERIENCE_TOAST.rise*(1-(1-t)**3),scale,alpha:smooth(age/.035)*(1-smooth((age-EXPERIENCE_TOAST.fadeStart)/(f.duration-EXPERIENCE_TOAST.fadeStart)))};
}
export function drawExperienceToast(c,f,camera=0){
 const s=experienceToastState(f);if(s.alpha<=0)return;
 c.save();c.translate(s.x-camera,s.y);c.scale(s.scale,s.scale);c.transform(1,0,-.08,1,0,0);c.globalAlpha*=s.alpha;
 c.font=`800 ${EXPERIENCE_TOAST.fontSize}px "${DAMAGE_NUMBER_FONT}", sans-serif`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
 c.lineWidth=3;c.strokeStyle='#07152d';c.strokeText('EXP',0,0);
 c.shadowColor='#28e6ff';c.shadowBlur=4;c.lineWidth=.7;c.strokeStyle='#41efff';c.strokeText('EXP',0,0);c.shadowBlur=0;
 const face=c.createLinearGradient(0,-10,0,11);face.addColorStop(0,'#f5ffff');face.addColorStop(.48,'#d9ffff');face.addColorStop(1,'#36ddf6');c.fillStyle=face;c.fillText('EXP',0,0);
 // Small luminous accents leave the word unobstructed, without a HUD panel.
 c.strokeStyle='#ff5db8';c.lineWidth=2;c.beginPath();c.moveTo(-29,5);c.lineTo(-25,-4);c.stroke();
 c.strokeStyle='#37eaff';c.lineWidth=1;c.globalAlpha*=.7;c.beginPath();c.moveTo(-18,14);c.lineTo(17,14);c.stroke();c.restore();
}
