import {INDUSTRIAL_ALIGNMENT} from './industrial-alignment.js';
import {WORLD} from './scene-config.js';
const at=(section,x,y,w,h)=>({x:section*2044+x,y,w,h});
const control=(id,label,section,x=360)=>({id,label,x:section*2044+x,y:535});
// Bounds are measured on the native midground. Masks below select luminous
// pixels only, preserving guards, arm housings and the approved broad color planes.
export const INDUSTRIAL_DETAILS={
 unloading:{controls:[control('yard-drive','装卸警示灯',0),control('crane-drive','装卸警示灯',3)],
  lamps:[at(5,1314,112,87,19),at(5,1514,112,88,19),at(5,1092,266,24,51),at(5,1802,266,25,51),at(3,1180,122,220,20)],
  dust:true,lighting:true},
 assembly:{controls:[control('line-drive','装配生产线',0),control('robot-drive','装配生产线',2)],
  lamps:[at(2,699,83,187,16),at(2,1402,82,192,17),at(2,500,166,21,84),at(5,1418,148,145,16)],
  belts:[at(2,1219,405,225,34),at(3,685,450,666,17)],
  sparks:[{x:4088+1280,y:366,phase:0},{x:2044+1040,y:344,phase:1.8}]},
 furnace:{controls:[control('entry-cooling','炉区冷却阀',0),control('main-cooling','炉区冷却阀',2)],
  lamps:[at(2,744,292,80,18),at(2,914,262,19,65),at(5,1350,188,174,17)],
  furnaces:[at(0,1180,280,218,99),at(1,1250,337,305,74),at(2,1142,237,410,160),at(3,663,292,330,148),at(4,1020,296,389,43)],
  steam:[{x:4088+1190,y:245},{x:8176+1200,y:292}],cooling:true},
 'saw-workshop':{controls:[control('saw-entry','车间切割设备',0),control('saw-drive','车间切割设备',1)],
  lamps:[at(1,303,118,130,11),at(1,1568,172,16,25),at(5,1313,244,151,15)],
  belts:[at(2,598,213,710,13),at(5,408,205,433,16)],
  sparks:[{x:2044+742,y:333,phase:.8},{x:4088+700,y:360,phase:2.1},{x:10220+495,y:352,phase:0}]}
};
export const INDUSTRIAL_DOORS={
 unloading:[{id:'unloading-exit',label:'工厂货运门',kind:'industrial-lift',manual:true,initial:0,x:11454,y:185,w:219*2,h:285,panel:{x:11454,y:185,w:438,h:107}}],
 assembly:[{id:'assembly-exit',label:'熔炉隔热门',kind:'industrial-split',manual:true,initial:0,x:11574,y:280,w:270,h:181}],
 furnace:[{id:'furnace-exit',label:'冷却通道门',kind:'industrial-split',manual:true,initial:0,x:11552,y:281,w:210,h:180}],
 'saw-workshop':[{id:'saw-workshop-exit',label:'车间出口门',kind:'industrial-split',manual:true,initial:0,x:11462,y:307,w:290,h:164}]
};
export function createIndustrial(config={}){return {time:0,machineTime:0,running:true,toggles:0,controls:(config.controls??[]).map(item=>({...item})),lamps:config.lamps??[],belts:config.belts??[],sparks:config.sparks??[],furnaces:config.furnaces??[],steam:config.steam??[],cooling:!!config.cooling,dust:!!config.dust,lighting:!!config.lighting};}
export function nearestIndustrialControl(industry,player){return industry.controls.filter(c=>Math.abs(c.x-player.x)<110&&Math.abs(c.y-player.y)<85).sort((a,b)=>Math.abs(a.x-player.x)-Math.abs(b.x-player.x))[0]??null;}
export function toggleIndustrial(industry,control){if(!industry.controls.includes(control))return false;industry.running=!industry.running;industry.toggles++;return true;}
export function industrialAction(industry){return industry.lighting?(industry.running?'关闭':'开启'):industry.cooling?(industry.running?'开启冷却':'恢复炉温'):(industry.running?'暂停':'启动');}
export function updateIndustrial(industry,dt,animated=true){if(!animated)return;industry.time+=dt;if(industry.running)industry.machineTime+=dt;}
export function furnaceDimming(industry,index){return industry.running?.08+.13*(.5+.5*Math.sin(industry.time*2.7+index*1.6)):.52;}
export function sparkParticles(time,source){const age=(time+source.phase)%3.4;if(age>.5)return [];return Array.from({length:6},(_,i)=>{const vx=(i-2.5)*39;return {x:source.x+vx*age,y:source.y-65*age+125*age*age,alpha:(1-age/.5)*.8};});}
export async function prepareIndustrialMasks(midground,config={}){
 const result=[];
 for(const [kind,regions]of [['lamp',config.lamps??[]],['furnace',config.furnaces??[]]])for(const region of regions){
  const plate=document.createElement('canvas');plate.width=region.w;plate.height=region.h;const c=plate.getContext('2d',{willReadFrequently:true});c.drawImage(midground,region.x,region.y,region.w,region.h,0,0,region.w,region.h);
  const pixels=c.getImageData(0,0,region.w,region.h);
  for(let i=0;i<pixels.data.length;i+=4){const p=pixels.data,r=p[i],g=p[i+1],b=p[i+2];p[i]=p[i+1]=p[i+2]=0;p[i+3]=r>220&&g>95&&r-b>95?p[i+3]:0;}
  c.putImageData(pixels,0,0);result.push({...region,kind,bitmap:await createImageBitmap(plate)});
 }
 return result;
}
export function drawIndustrial(ctx,midground,industry,masks,camera,player,animated=true){
 if(!industry.controls.length)return;const time=animated?industry.time:0;
 for(const [i,region]of masks.entries()){const x=region.x-camera;if(x+region.w<0||x>WORLD.viewWidth)continue;ctx.save();ctx.globalAlpha=region.kind==='furnace'?furnaceDimming(industry,i):industry.lighting&&!industry.running?.82:animated?.1+.18*(.5+.5*Math.sin(time*1.7+i)):0;ctx.drawImage(region.bitmap,x,region.y);ctx.restore();}
 // Original conveyor pixels circulate inside their fixed rails, at native scale.
 for(const belt of industry.belts){const x=belt.x-camera;if(x+belt.w<0||x>WORLD.viewWidth)continue;const offset=industry.machineTime*32%belt.w;ctx.save();ctx.beginPath();ctx.rect(x,belt.y,belt.w,belt.h);ctx.clip();for(const start of [x-offset,x-offset+belt.w])ctx.drawImage(midground,belt.x,belt.y,belt.w,belt.h,start,belt.y,belt.w,belt.h);ctx.restore();}
 if(animated&&industry.running)for(const source of industry.sparks){if(Math.abs(source.x-camera-640)>750)continue;ctx.save();ctx.strokeStyle='#ffe4a2';ctx.lineWidth=2.5;ctx.lineCap='round';for(const p of sparkParticles(industry.machineTime,source)){ctx.globalAlpha=p.alpha;ctx.beginPath();ctx.moveTo(p.x-camera,p.y);ctx.lineTo(p.x-camera+3,p.y-5);ctx.stroke();}ctx.restore();}
 if(animated&&industry.cooling&&!industry.running)for(const source of industry.steam){const x=source.x-camera;if(x< -100||x>1380)continue;ctx.save();for(let i=0;i<4;i++){const f=(time*.35+i*.25)%1;ctx.globalAlpha=(1-f)*.12;ctx.fillStyle='#ead8b5';ctx.beginPath();ctx.ellipse(x+Math.sin(f*5+i)*15,source.y-f*85,10+f*19,5+f*11,0,0,Math.PI*2);ctx.fill();}ctx.restore();}
 if(animated&&industry.dust){ctx.save();ctx.fillStyle='#e3ba7a';for(let i=0;i<20;i++){const x=((i*233+time*9-camera*.1)%1480+1480)%1480-100,y=90+(i*71+time*3)%330;ctx.globalAlpha=.12+(i%3)*.06;ctx.fillRect(x,y,2,2);}ctx.restore();}
 const nearest=nearestIndustrialControl(industry,player);
 for(const c of industry.controls){const x=c.x-camera;if(x< -50||x>1330)continue;ctx.save();ctx.fillStyle='#342219';ctx.strokeStyle='#1e1511';ctx.lineWidth=5;ctx.beginPath();ctx.roundRect(x-23,420,46,51,6);ctx.fill();ctx.stroke();ctx.fillStyle='#b37946';ctx.fillRect(x-17,425,34,6);ctx.fillStyle=industry.running?'#ffcb65':'#829b87';ctx.fillRect(x-12,438,24,11);ctx.fillStyle='#211812';ctx.fillRect(x-10,456,20,6);if(nearest===c){ctx.strokeStyle='#f2d092';ctx.lineWidth=2;ctx.strokeRect(x-28,415,56,61);}ctx.restore();}
}

// All effects and moving apertures follow the measured native section placement.
for(const [id,placements]of Object.entries(INDUSTRIAL_ALIGNMENT)){
 const shift=x=>placements.find(p=>x>=p.x&&x<p.end)?.translateY??0;
 const details=INDUSTRIAL_DETAILS[id];
 for(const field of ['lamps','belts','furnaces','sparks','steam'])for(const item of details[field]??[])item.y+=shift(item.x+(item.w??0)/2);
 for(const door of INDUSTRIAL_DOORS[id]){const dy=shift(door.x+door.w/2);door.y+=dy;if(door.panel)door.panel.y+=dy;}
}
