import {drawBillboardFaults} from './billboard-effects.js';

// Features are anchored to the untouched crossroads midground, not screen space.
const lights=(base,points)=>points.map(([x,y,r=17],i)=>({x:base+x,y,r,phase:i*.9+base/700}));
export const CROSSROADS_DETAILS={
 lights:[
  ...lights(0,[[831,156],[951,156]]),
  ...lights(2044,[[839,157]]),
  ...lights(4088,[[776,147],[883,147],[1373,147],[1478,147]]),
  ...lights(6132,[[563,188],[669,188],[988,88],[1588,90]]),
  ...lights(8176,[[923,184]]),
  ...lights(10220,[[745,193],[844,193],[1145,147],[1567,156]])
 ],
 bars:[
  {x:1086,y:326,w:141,h:15},{x:1653,y:327,w:137,h:15},
  {x:2044+649,y:333,w:110,h:14},{x:2044+1738,y:337,w:108,h:13},
  {x:4088+358,y:345,w:108,h:14},{x:4088+1668,y:345,w:155,h:15},
  {x:6132+1148,y:360,w:139,h:14},{x:8176+1128,y:329,w:143,h:14},
  {x:10220+1088,y:370,w:126,h:15},{x:10220+1581,y:372,w:132,h:15}
 ],
 screens:[
  {phase:1.3,seed:23,face:[[7140,144],[7703,144],[7703,337],[7140,337]]},
  {phase:6.1,seed:29,face:[[11406,176],[11730,176],[11730,246],[11406,246]]}
 ],
 controls:[
  {id:'entry-power',label:'入口配电箱',x:380,y:535,display:{x:357,y:398,w:16,h:23}},
  {id:'screen-power',label:'宣传屏配电箱',x:6927,y:535,display:{x:6900,y:382,w:16,h:23}},
  {id:'exit-power',label:'岗亭配电箱',x:11180,y:535,display:{x:11162,y:339,w:16,h:23}}
 ]
};
export function createCheckpoint(config={}){return {time:0,disabledUntil:0,cuts:0,lights:config.lights??[],bars:config.bars??[],screens:config.screens??[],controls:config.controls??[]};}
export function updateCheckpoint(checkpoint,dt){checkpoint.time+=dt;}
export function checkpointRemaining(checkpoint){return Math.max(0,checkpoint.disabledUntil-checkpoint.time);}
export function nearestPowerControl(checkpoint,player){return checkpoint.controls.filter(control=>Math.abs(control.x-player.x)<115&&Math.abs(control.y-player.y)<85).sort((a,b)=>Math.abs(a.x-player.x)-Math.abs(b.x-player.x))[0]??null;}
export function cutCheckpointPower(checkpoint,control){
 if(!checkpoint.controls.includes(control)||checkpointRemaining(checkpoint)>0)return false;
 checkpoint.disabledUntil=checkpoint.time+8;checkpoint.cuts++;return true;
}
export function drawCheckpoint(ctx,checkpoint,camera,time,player,animated=true){
 const disabled=checkpointRemaining(checkpoint)>0,nearby=nearestPowerControl(checkpoint,player),visible=(x,w=0)=>x+w>=camera&&x<=camera+1280;
 if(animated||disabled){
  ctx.save();ctx.fillStyle='#10172b';
  for(const light of checkpoint.lights){if(!visible(light.x-light.r,light.r*2))continue;
   ctx.globalAlpha=disabled?.93:.08+.25*(.5+.5*Math.sin(time*2.4+light.phase));
   ctx.beginPath();ctx.arc(light.x-camera,light.y,light.r,0,Math.PI*2);ctx.fill();
  }
  for(const bar of checkpoint.bars){if(!visible(bar.x,bar.w))continue;ctx.globalAlpha=disabled?.93:.12+.35*(.5+.5*Math.sin(time*3.1+bar.x));ctx.fillRect(bar.x-camera,bar.y,bar.w,bar.h);}
  ctx.restore();
  if(disabled){for(const screen of checkpoint.screens){if(!visible(screen.face[0][0],screen.face[1][0]-screen.face[0][0]))continue;ctx.save();ctx.fillStyle='#11172b';ctx.globalAlpha=.94;ctx.beginPath();screen.face.forEach(([x,y],i)=>i?ctx.lineTo(x-camera,y):ctx.moveTo(x-camera,y));ctx.closePath();ctx.fill();ctx.restore();}}
  else{
   drawBillboardFaults(ctx,checkpoint.screens,camera,time);
   for(const screen of checkpoint.screens){const [[x,y],[right],[,bottom]]=screen.face;if(!visible(x,right-x))continue;
    ctx.save();ctx.fillStyle='#ffa4aa';ctx.globalAlpha=.15;ctx.fillRect(x-camera+8,y+6+((time*.19+screen.phase)%1)*(bottom-y-18),right-x-16,3);ctx.restore();
   }
  }
 }
 // Small breaker indicators sit on the existing boxes; no new large scenery.
 for(const control of checkpoint.controls){const d=control.display;if(!visible(d.x,d.w))continue;ctx.save();ctx.fillStyle='#101d30';ctx.fillRect(d.x-camera-2,d.y-2,d.w+4,d.h+4);ctx.fillStyle=disabled?'#75d9d3':'#e85d7d';ctx.globalAlpha=control===nearby?1:.65;ctx.fillRect(d.x-camera,d.y,d.w,d.h);ctx.fillStyle='#d9e9ec';ctx.fillRect(d.x-camera+5,d.y+5,6,12);ctx.restore();}
}
