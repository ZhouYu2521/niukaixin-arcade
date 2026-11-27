export const PLAYER_HIT_FEEDBACK={duration:.2,flashDuration:.14,flashStrength:.55};
export const PLAYER_DAMAGE_SCREEN=Object.freeze({duration:.18,washAlpha:.05,edgeAlpha:.12});
export const PLAYER_LOW_HEALTH_SCREEN=Object.freeze({threshold:.3,critical:.1,washAlpha:.035,edgeAlpha:.3});
const clamp=t=>Math.max(0,Math.min(1,t));
export function startPlayerHitFeedback(b,damage,sourceX){
 b.playerHitCount=(b.playerHitCount??0)+1;
 b.playerHitFeedback={remaining:PLAYER_HIT_FEEDBACK.duration,screenRemaining:damage>0?PLAYER_DAMAGE_SCREEN.duration:0,damage,direction:Math.sign(b.x-sourceX)||-b.facing,contactSide:Math.sign(sourceX-b.x)||b.facing};
}
export function stepPlayerHitFeedback(b,dt,realDt=dt){if(b.playerHitFeedback){b.playerHitFeedback.screenRemaining=Math.max(0,(b.playerHitFeedback.screenRemaining??0)-realDt);b.playerHitFeedback.remaining=Math.max(0,b.playerHitFeedback.remaining-dt);if(!b.playerHitFeedback.remaining)b.playerHitFeedback=null;}}
export function playerDamageScreenAlpha(b){const f=b.playerHitFeedback;if(!f||!(f.damage>0)||['title','won'].includes(b.run?.mode))return 0;return clamp((f.screenRemaining??0)/PLAYER_DAMAGE_SCREEN.duration)**2;}
export function playerLowHealthScreenAlpha(b){
 const run=b.run,hp=run?.hp,maxHP=run?.stats?.().maxHP;
 if(!['playing','paused'].includes(run?.mode)||b.deathSequence||!(hp>0)||!(maxHP>0))return 0;
 const t=clamp((PLAYER_LOW_HEALTH_SCREEN.threshold-hp/maxHP)/(PLAYER_LOW_HEALTH_SCREEN.threshold-PLAYER_LOW_HEALTH_SCREEN.critical));
 return t*t*(3-2*t);
}
export function drawPlayerDamageScreen(c,b){
 const hit=playerDamageScreenAlpha(b),low=playerLowHealthScreenAlpha(b);
 // Keep a steady health-driven vignette after the brief hit flash expires.
 // Use the stronger feedback per layer so repeated hits don't stack opacity.
 const wash=Math.max(hit*PLAYER_DAMAGE_SCREEN.washAlpha,low*PLAYER_LOW_HEALTH_SCREEN.washAlpha),edge=Math.max(hit*PLAYER_DAMAGE_SCREEN.edgeAlpha,low*PLAYER_LOW_HEALTH_SCREEN.edgeAlpha);
 if(wash<=0&&edge<=0)return;
 c.save();c.globalCompositeOperation='source-over';c.globalAlpha=1;
 c.fillStyle=`rgba(235,28,48,${wash})`;c.fillRect(0,0,1280,724);
 const g=c.createRadialGradient(640,362,150,640,362,760);g.addColorStop(0,'rgba(220,18,38,0)');g.addColorStop(.42,'rgba(220,18,38,0)');g.addColorStop(1,`rgba(220,18,38,${edge})`);c.fillStyle=g;c.fillRect(0,0,1280,724);c.restore();
}
export function playerHitFlash(b){const f=b.playerHitFeedback;if(!f)return 0;const age=PLAYER_HIT_FEEDBACK.duration-f.remaining;return PLAYER_HIT_FEEDBACK.flashStrength*clamp(1-age/PLAYER_HIT_FEEDBACK.flashDuration);}
// Rendering displacement only; collision, source bones and ground position stay unchanged.
export function playerHitOffset(b){const f=b.playerHitFeedback;if(!f)return 0;const t=clamp((PLAYER_HIT_FEEDBACK.duration-f.remaining)/PLAYER_HIT_FEEDBACK.duration);return f.direction*Math.sin(t*Math.PI)*5*(1-t);}
export function tintPlayerFrame(canvas,alpha){const c=canvas.getContext('2d');c.save();c.globalCompositeOperation='source-atop';c.globalAlpha=alpha;c.fillStyle='#fff1e4';c.fillRect(0,0,canvas.width,canvas.height);c.restore();return canvas;}
export function drawPlayerHitContact(c,b){
 const f=b.playerHitFeedback;if(!f)return;const t=clamp((PLAYER_HIT_FEEDBACK.duration-f.remaining)/PLAYER_HIT_FEEDBACK.duration),x=b.x-b.camera+f.contactSide*22,y=b.y-b.jump-103,size=(14+10*Math.sin(t*Math.PI))*(1-t*.55);
 c.save();c.globalAlpha=1-t;c.translate(x,y);c.rotate(-.3*f.contactSide);const shape=[[0,-size],[-size*.22,-size*.2],[-size*.7,-size*.4],[-size*.28,0],[-size*.65,size*.45],[-size*.1,size*.2],[0,size],[size*.2,size*.2],[size*.65,size*.45],[size*.3,0],[size*.65,-size*.5],[size*.15,-size*.25]];
 const paint=scale=>{c.beginPath();shape.forEach(([a,z],i)=>i?c.lineTo(a*scale,z*scale):c.moveTo(a*scale,z*scale));c.closePath();};paint(1);c.strokeStyle='#151b2c';c.lineWidth=4;c.stroke();c.fillStyle='#ff9b76';c.fill();paint(.5);c.fillStyle='#fff1cb';c.fill();c.restore();
 for(let i=0;i<4;i++){const angle=.8+i*1.8,dist=12+t*25;c.save();c.globalAlpha=(1-t)*.8;c.translate(x+Math.cos(angle)*dist,y+Math.sin(angle)*dist*.65);c.rotate(angle);c.fillStyle=i%2?'#ffb57c':'#fff0c3';c.fillRect(-3,-1,6,2);c.restore();}
}
