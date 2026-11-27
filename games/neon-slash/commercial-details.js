import {clamp} from './scene-config.js';
import {COMMERCIAL_BILLBOARDS,drawBillboardFaults} from './billboard-effects.js';

// Coordinates belong to the intact 12288 × 724 commercial midground.
export const COMMERCIAL_DETAILS={
 billboards:COMMERCIAL_BILLBOARDS,
 steam:[{x:988,y:332}],
 lanterns:[{x:806,y:305,rx:27,ry:33,phase:0},{x:1318,y:305,rx:29,ry:34,phase:1.8}],
 arcades:[
  {screen:[[3328,351],[3374,351],[3380,387],[3331,387]],color:'#75f2ff',phase:0},
  {screen:[[3430,350],[3474,350],[3481,386],[3436,386]],color:'#ffa4e5',phase:1.2}
 ],
 vending:[
  {id:'cyan-drinks',label:'青蓝售货机',x:6540,y:535,slotY:452,color:'#75e9ef',display:{x:6512,y:407,w:37,h:16}},
  {id:'pink-drinks',label:'玫红售货机',x:6672,y:535,slotY:449,color:'#f48cd1',display:{x:6648,y:402,w:35,h:16}}
 ]
};
export function createStreetDetails(config={}){
 return {time:0,billboards:config.billboards??[],steam:config.steam??[],lanterns:config.lanterns??[],arcades:config.arcades??[],
  machines:(config.vending??[]).map(machine=>({...machine,readyAt:0})),drinks:[],dispensed:0,collected:0};
}
export function nearestVending(details,player){
 return details.machines.filter(machine=>Math.abs(machine.x-player.x)<105&&Math.abs(machine.y-player.y)<90)
  .sort((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y))[0]??null;
}
export function vendingWait(details,machine){return Math.max(0,machine.readyAt-details.time);}
export function dispenseDrink(details,machine){
 if(!machine||!details.machines.includes(machine)||vendingWait(details,machine)>0||details.drinks.some(drop=>drop.machineId===machine.id))return false;
 machine.readyAt=details.time+8;
 details.drinks.push({machineId:machine.id,x:machine.x,y:machine.slotY,groundY:machine.y,slotY:machine.slotY,age:0,color:machine.color});
 details.dispensed++;return true;
}
export function updateStreetDetails(details,player,dt){
 details.time+=dt;let picked=0;
 for(const drink of details.drinks){
  const previousAge=drink.age;drink.age+=dt;
  if(drink.age<.8){const t=drink.age/.8;drink.y=drink.slotY+(drink.groundY-drink.slotY)*t*t-18*Math.sin(t*Math.PI);continue;}
  if(previousAge<.8)drink.y=drink.groundY;
  const distance=Math.hypot(player.x-drink.x,(player.y-drink.y)*1.3);
  if(distance<110){const follow=1-Math.exp(-dt*8);drink.x+=(player.x-drink.x)*follow;drink.y+=(player.y-drink.y)*follow;}
  if(Math.hypot(player.x-drink.x,(player.y-drink.y)*1.3)<25){drink.collected=true;picked++;details.collected++;}
 }
 details.drinks=details.drinks.filter(drink=>!drink.collected);return picked;
}
const visible=(x,camera,padding=80)=>x-camera>-padding&&x-camera<1280+padding;
export function drawStreetAmbience(ctx,details,camera,time){
 drawBillboardFaults(ctx,details.billboards,camera,time);
 ctx.save();ctx.lineCap='round';
 for(const source of details.steam){if(!visible(source.x,camera))continue;
  for(let i=0;i<3;i++){
   const age=((time/3.8+i/3)%1+1)%1,x=source.x-camera+(i-1)*15+Math.sin(age*5+i)*4,y=source.y-age*47;
   ctx.globalAlpha=Math.sin(age*Math.PI)*.32;ctx.strokeStyle='#ffeac4';ctx.lineWidth=5;
   ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x-9,y-7,x+9,y-14,x+1,y-22);ctx.stroke();
  }
 }
 for(const lantern of details.lanterns){if(!visible(lantern.x,camera))continue;
  const x=lantern.x-camera,breath=.5+.5*Math.sin(time*1.45+lantern.phase);
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=.08+.14*breath;ctx.fillStyle='#ffcf79';
  ctx.beginPath();ctx.ellipse(x,lantern.y,lantern.rx,lantern.ry,0,0,Math.PI*2);ctx.fill();
  ctx.globalAlpha=.025+.035*breath;ctx.beginPath();ctx.ellipse(x,477,68,9,0,0,Math.PI*2);ctx.fill();
 }
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 for(const arcade of details.arcades){const left=arcade.screen[0][0];if(!visible(left,camera))continue;
  ctx.save();ctx.beginPath();arcade.screen.forEach(([x,y],i)=>i?ctx.lineTo(x-camera,y):ctx.moveTo(x-camera,y));ctx.closePath();
  ctx.fillStyle='#173250';ctx.globalAlpha=.75;ctx.fill();ctx.globalAlpha=.8;
  ctx.fillStyle=arcade.color;const phase=(time+arcade.phase)%4;
  // Two broad pixel sprites and a moving ball fit the existing tiny screens.
  for(let i=0;i<2;i++){const x=left-camera+7+i*22,y=356+Math.sin(time*2+i+arcade.phase)*3;ctx.fillRect(x,y,12,5);ctx.fillRect(x-3,y+4,18,6);ctx.fillStyle='#173250';ctx.fillRect(x+2,y+5,3,3);ctx.fillRect(x+8,y+5,3,3);ctx.fillStyle=arcade.color;}
  ctx.fillRect(left-camera+8+phase*9,378-Math.sin(phase*Math.PI)*3,4,4);ctx.fillRect(left-camera+7,383,38,2);ctx.restore();
 }
 ctx.restore();
}
export function drawVendingIndicators(ctx,details,camera,player,time){
 const nearby=nearestVending(details,player);
 for(const machine of details.machines){if(!visible(machine.x,camera))continue;
  const busy=vendingWait(details,machine)>0,display=machine.display;
  ctx.save();ctx.globalAlpha=.8;ctx.fillStyle='#142239';ctx.fillRect(display.x-camera,display.y,display.w,display.h);
  const progress=busy?1-vendingWait(details,machine)/8:1;ctx.fillStyle=busy?'#d6a5a8':machine.color;
  ctx.globalAlpha=busy?.7:.65+.25*Math.sin(time*2);ctx.fillRect(display.x-camera+4,display.y+5,(display.w-8)*clamp(progress,0,1),5);
  if(machine===nearby){ctx.globalAlpha=.65;ctx.strokeStyle=machine.color;ctx.lineWidth=3;ctx.strokeRect(machine.x-camera-24,machine.slotY-8,48,16);}
  ctx.restore();
 }
}
export function drawStreetDrinks(ctx,details,camera,shadows=true){
 for(const drink of details.drinks){if(!visible(drink.x,camera))continue;
  const x=drink.x-camera,y=drink.y-10-(drink.age>=.8?Math.sin(drink.age*4)*3:0);
  ctx.save();
  if(shadows){ctx.globalAlpha=.25;ctx.fillStyle='#08172b';ctx.beginPath();ctx.ellipse(x,Math.max(drink.groundY,drink.y)+3,13,4,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;}
  ctx.translate(x,y);ctx.rotate(drink.age<.8?Math.sin(drink.age*7)*.2:0);ctx.lineJoin='round';ctx.lineWidth=3;ctx.strokeStyle='#10233a';ctx.fillStyle=drink.color;
  ctx.fillRect(-7,-11,14,22);ctx.strokeRect(-7,-11,14,22);ctx.fillStyle='#d9f7f4';ctx.fillRect(-6,-10,12,3);ctx.fillRect(-2,-3,4,9);ctx.restore();
 }
}
