// All art samples use the original full-size stronghold midground.
export const STRONGHOLD_DETAILS={
 flags:[
  {x:1034,y:108,w:108,h:180},{x:2688,y:96,w:214,h:129},
  {x:4338,y:217,w:92,h:118},{x:6829,y:199,w:115,h:132},
  {x:7432,y:192,w:89,h:114},{x:9852,y:130,w:102,h:135},
  {x:11032,y:148,w:85,h:124},{x:11863,y:173,w:84,h:128}
 ],
 fixtures:[
  {rect:[409,336,18,80]},{rect:[701,335,18,81]},
  {face:[[1638,78],[1682,65],[1694,103],[1651,116]]},
  {face:[[3496,131],[3545,118],[3554,154],[3506,168]]},
  {face:[[4468,61],[4501,68],[4491,95],[4460,87]]},
  {face:[[4522,73],[4553,80],[4543,105],[4513,98]]},
  {face:[[4959,120],[4983,123],[4975,149],[4953,145]]},
  {face:[[5000,127],[5024,131],[5016,153],[4992,150]]},
  {face:[[6763,58],[6795,65],[6786,94],[6753,87]]},
  {face:[[6811,70],[6842,78],[6832,106],[6802,98]]},
  {face:[[8035,73],[8071,68],[8075,94],[8043,100]]},
  {face:[[8087,64],[8119,59],[8127,86],[8095,92]]},
  {circle:[9154,114,15]},{circle:[9764,116,15]},
  {rect:[9413,94,146,23]},
  {face:[[11172,46],[11218,53],[11211,78],[11165,72]]},
  {face:[[11788,65],[11828,70],[11820,98],[11780,92]]}
 ],
 controls:[
  {id:'yard-lights',label:'入口照明电箱',x:421,y:535,display:{x:410,y:426,w:16,h:22}},
  {id:'warehouse-lights',label:'仓库照明电箱',x:8377,y:535,display:{x:8369,y:422,w:16,h:22}}
 ]
};
export const STRONGHOLD_DOORS=[
 {id:'yard-shutter',label:'停车场卷帘门',x:1325,y:276,w:269,h:194,phase:0,
  edgeFill:{x:1335,width:10},occluders:[[[1282,386],[1290,374],[1323,374],[1334,386],[1334,475],[1282,475]]]},
 {id:'west-shutter',label:'西侧维修卷帘门',x:4587,y:276,w:205,h:190,phase:6},
 {id:'east-shutter',label:'东侧维修卷帘门',x:7684,y:282,w:191,h:181,phase:11},
 {id:'warehouse-shutter',label:'仓库装卸卷帘门',x:9235,y:212,w:442,h:248,phase:3},
 {id:'factory-gate',label:'军械工厂铁门',kind:'split',manual:true,initial:0,x:11247,y:178,w:474,h:286,
  panels:[{x:11247,y:178,w:197,h:286,direction:-1},{x:11546,y:178,w:175,h:286,direction:1}]}
];
export function createStronghold(config={}){return {time:0,lightsOn:true,toggles:0,flags:config.flags??[],fixtures:config.fixtures??[],controls:config.controls??[]};}
export function nearestStrongholdControl(stronghold,player){return stronghold.controls.filter(control=>Math.abs(control.x-player.x)<115&&Math.abs(control.y-player.y)<85).sort((a,b)=>Math.abs(a.x-player.x)-Math.abs(b.x-player.x))[0]??null;}
export function toggleStrongholdLighting(stronghold,control){if(!stronghold.controls.includes(control))return false;stronghold.lightsOn=!stronghold.lightsOn;stronghold.toggles++;return true;}
export function drawStronghold(ctx,midground,stronghold,camera,player,animated=true){
 const visible=(x,w=0)=>x+w>=camera&&x<=camera+1280;
 if(animated){
  for(const flag of stronghold.flags){if(!visible(flag.x,flag.w))continue;
   // Shift only the painted flag interior by a few native pixels. The original
   // outline, hanging rail and hidden scenery remain intact at the same origin.
   for(let row=0;row<flag.h;row+=8){const height=Math.min(8,flag.h-row),weight=Math.sin(row/flag.h*Math.PI),shift=Math.sin(stronghold.time*1.8+row*.035+flag.x)*2.2*weight;
    ctx.drawImage(midground,flag.x+shift,flag.y+row,flag.w,height,flag.x-camera,flag.y+row,flag.w,height);
   }
  }
 }
 if(animated||!stronghold.lightsOn){
  ctx.save();ctx.fillStyle='#101a30';
  for(const [i,fixture]of stronghold.fixtures.entries()){
   const x=fixture.rect?.[0]??fixture.circle?.[0]??fixture.face[0][0];if(!visible(x,160))continue;
   ctx.globalAlpha=stronghold.lightsOn?.06+.24*(.5+.5*Math.sin(stronghold.time*2.2+i*1.1)):.94;
   if(fixture.rect){const [x,y,w,h]=fixture.rect;ctx.fillRect(x-camera,y,w,h);}
   else if(fixture.circle){const [x,y,r]=fixture.circle;ctx.beginPath();ctx.arc(x-camera,y,r,0,Math.PI*2);ctx.fill();}
   else{ctx.beginPath();fixture.face.forEach(([px,py],index)=>index?ctx.lineTo(px-camera,py):ctx.moveTo(px-camera,py));ctx.closePath();ctx.fill();}
  }ctx.restore();
 }
 const nearby=nearestStrongholdControl(stronghold,player);
 for(const control of stronghold.controls){const d=control.display;if(!visible(d.x,d.w))continue;ctx.save();ctx.fillStyle='#102439';ctx.fillRect(d.x-camera-2,d.y-2,d.w+4,d.h+4);ctx.globalAlpha=control===nearby?.9:.7;ctx.fillStyle=stronghold.lightsOn?'#f17385':'#74dad8';ctx.fillRect(d.x-camera,d.y,d.w,d.h);ctx.fillStyle='#d5edf1';ctx.fillRect(d.x-camera+5,d.y+4,6,13);ctx.restore();}
}
