import {enemyEntranceVisible,enemyEntranceTargetable} from './enemy-entrances.js?v=entry-hit1';
export const ENEMY_LOCATION_GUIDE=Object.freeze({width:1280,inset:30,bodyMargin:40,minY:180,maxY:586,bodyHeight:110});
const clamp=(v,a,z)=>Math.min(z,Math.max(a,v));
// One marker per side points to the nearest active enemy; no counters or labels.
export function enemyLocationGuides(b){
 if(b.run?.mode!=='playing'||b.run.hp<=0||b.deathSequence)return [];
 const cfg=ENEMY_LOCATION_GUIDE,nearest=new Map(),camera=b.camera??0;
 for(const e of b.enemies??[]){
  if(!(e.hp>0)||!Number.isFinite(e.x)||!Number.isFinite(e.y)||!enemyEntranceVisible(e)||!enemyEntranceTargetable(e))continue;
  const sx=e.x-camera,side=sx< -cfg.bodyMargin?'left':sx>cfg.width+cfg.bodyMargin?'right':null;
  if(!side)continue;
  const distance=Math.hypot(e.x-(b.x??camera+640),(e.y-(b.y??585))*1.4);
  if(!nearest.has(side)||distance<nearest.get(side).distance)nearest.set(side,{side,targetId:e.id,distance,x:side==='left'?cfg.inset:cfg.width-cfg.inset,y:clamp(e.y-cfg.bodyHeight,cfg.minY,cfg.maxY)});
 }
 return ['left','right'].filter(side=>nearest.has(side)).map(side=>nearest.get(side));
}
export function drawEdgeDirection(c,guide,time=0){
 const color=guide.color??'#ff95bc',pulse=.87+.09*Math.sin(time*4);
 c.save();c.translate(guide.x,guide.y);c.scale(guide.side==='left'?-1:1,1);c.globalAlpha=pulse;c.lineJoin='round';c.lineCap='round';
 c.fillStyle='#0a1729e8';c.strokeStyle=guide.color?'#49868f':'#a24d70';c.lineWidth=1.5;c.beginPath();c.arc(0,0,19,0,Math.PI*2);c.fill();c.stroke();
 c.shadowColor=color;c.shadowBlur=8;c.fillStyle=color;c.beginPath();c.moveTo(-9,-9);c.lineTo(-1,-9);c.lineTo(8,0);c.lineTo(-1,9);c.lineTo(-9,9);c.lineTo(0,0);c.closePath();c.fill();
 c.shadowBlur=0;c.strokeStyle='#f0faff';c.lineWidth=2;c.beginPath();c.moveTo(-3,-4);c.lineTo(1,0);c.lineTo(-3,4);c.stroke();c.restore();
}
export function drawEnemyLocationGuides(c,b){
 for(const guide of enemyLocationGuides(b))drawEdgeDirection(c,guide,b.run.time??0);
}
