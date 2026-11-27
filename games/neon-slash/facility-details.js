import {WORLD,clamp} from './scene-config.js';
const control=(id,label,x,type='power')=>({id,label,x,y:535,type});
export const PHASES=[{id:'phase-1',name:'第一阶段 · 稳定供能'},{id:'phase-2',name:'第二阶段 · 能源过载'},{id:'phase-3',name:'第三阶段 · 外围熄灯'},{id:'victory',name:'通关环境 · 城市亮起'}];
export const FACILITY_CONFIG={
 'elevated-entry':{palette:'violet',controls:[control('entry-grid','高架警戒灯',360),control('patrol-grid','高架警戒灯',4450)],wind:true},
 'blockade-convoy':{palette:'violet',controls:[control('convoy-grid','车队警戒灯',360),control('blockade-grid','车队警戒灯',6492)]},
 'inner-checkpoint':{palette:'violet',controls:[control('scan-grid','检查站电源',360),control('scan-control','货物扫描器',4450)],scanner:{x:4960,y:238,w:394,h:211}},
 'castle-bridge':{palette:'violet',controls:[control('bridge-grid','长桥警戒灯',360),control('bridge-release','桥面封锁',10070,'barrier')],wind:true,gate:true},
 'tower-lobby':{palette:'crimson',controls:[control('lobby-grid','大厅能源灯',360),control('hall-grid','大厅能源灯',6492)]},
 'elevator-hangar':{palette:'crimson',controls:[control('cargo-run','升降货舱',360,'cargo'),control('cargo-platform','升降货舱',4450,'cargo')],cargo:true,lift:true},
 'throne-hall':{palette:'crimson',controls:[control('throne-grid','王座大厅能源灯',360),control('throne-main','王座大厅能源灯',6492)]},
 'rooftop-finale':{palette:'crimson',controls:[control('roof-grid','外侧警戒灯',360),control('phase-preview','塔顶环境预览',10070,'phase')],phases:true,wind:true}
};
const crimson=['#1d1720','#3b2734','#623044','#f2b66d','#4c2936'];
export const FACILITY_DOORS={
 'tower-lobby':[{id:'lobby-exit',label:'内部装甲门',kind:'industrial-split',manual:true,initial:0,x:11550,y:225,w:300,h:244,palette:crimson}],
 'throne-hall':[{id:'throne-exit',label:'塔顶装甲门',kind:'industrial-split',manual:true,initial:0,x:11540,y:218,w:307,h:245,palette:crimson}]
};
export function createFacility(config={}){return {config,controls:(config.controls??[]).map(c=>({...c})),time:0,powerOn:true,cargoRunning:true,cargoTime:0,toggles:0,gateOpen:false,phase:'phase-1',visualFrom:'phase-1',visualTo:'phase-1',visualTime:1,lift:null};}
export function nearestFacilityControl(facility,player){return facility.controls.filter(c=>Math.abs(c.x-player.x)<112&&Math.abs(c.y-player.y)<85).sort((a,b)=>Math.abs(a.x-player.x)-Math.abs(b.x-player.x))[0]??null;}
export function facilityAction(facility,control){switch(control.type){case'cargo':return `${facility.cargoRunning?'暂停':'启动'}${control.label}`;case'barrier':return `${facility.gateOpen?'恢复':'解除'}${control.label}`;case'phase':return facility.visualTime<.65?'环境切换中…':'切换塔顶环境（场景预览）';default:return `${facility.powerOn?'关闭':'开启'}${control.label}`;}}
export function setFacilityPhase(facility,id){if(!facility.config.phases||!PHASES.some(p=>p.id===id)||facility.visualTime<.65)return false;if(facility.phase===id)return true;facility.visualFrom=facility.phase;facility.visualTo=id;facility.visualTime=0;facility.phase=id;return true;}
export function useFacilityControl(facility,control){if(!facility.controls.includes(control))return false;switch(control.type){case'cargo':facility.cargoRunning=!facility.cargoRunning;break;case'barrier':if(facility.visualTime<.65)return false;facility.gateOpen=!facility.gateOpen;facility.visualFrom=facility.visualTo;facility.visualTo=facility.gateOpen?'open':'phase-1';facility.visualTime=0;break;case'phase':if(!setFacilityPhase(facility,PHASES[(PHASES.findIndex(p=>p.id===facility.phase)+1)%PHASES.length].id))return false;break;default:facility.powerOn=!facility.powerOn;}facility.toggles++;return true;}
export function beginLift(facility){if(!facility.config.lift||facility.lift)return false;facility.lift={time:0,duration:2.5,done:false};return true;}
export function updateFacility(facility,dt,animated=true){if(animated){facility.time+=dt;if(facility.cargoRunning)facility.cargoTime+=dt;}facility.visualTime+=dt;if(facility.lift&&!facility.lift.done){facility.lift.time=Math.min(facility.lift.duration,facility.lift.time+dt);facility.lift.done=facility.lift.time>=facility.lift.duration;return facility.lift.done;}return false;}
export function facilityMix(facility){const t=clamp(facility.visualTime/.65,0,1);return t*t*(3-2*t);}
export function cargoY(time,spec){return spec.minY+(spec.maxY-spec.minY)*(.5-.5*Math.cos(time*Math.PI*2/spec.periodSeconds));}
export function landmarkRect(camera,image,spec){const progress=clamp(camera/(WORLD.width-WORLD.viewWidth),0,1),height=spec.initialHeight+(spec.finalHeight-spec.initialHeight)*progress,bottom=(spec.initialBottom??spec.bottom)+(spec.bottom-(spec.initialBottom??spec.bottom))*progress,width=height*image.width/image.height;return{x:WORLD.viewWidth-(spec.rightInset??42)-width,y:bottom-height,width,height};}
export function facilityImage(images,facility,name,key){if(name==='midground')return images[key==='phase-1'?'midground':key]??images.midground;return name==='background'&&key==='victory'?images.victoryBackground??images.background:images[name];}
export function drawFacilityBackdrop(ctx,images,facility,extras,camera){
 if(images.landmark){const r=landmarkRect(camera,images.landmark,extras.landmarkSpec);ctx.drawImage(images.landmark,r.x,r.y,r.width,r.height);}
 if(images.cargo){const s=extras.cargoSpec;ctx.drawImage(images.cargo,s.x-camera,cargoY(facility.cargoTime,s),s.width,s.height);}
}
export function drawFacility(ctx,facility,camera,player,animated=true){
 const color=facility.config.palette==='crimson'?'#ff5663':'#bd81ff',nearest=nearestFacilityControl(facility,player),scan=facility.config.scanner;
 if(scan&&facility.powerOn&&animated){const x=scan.x-camera;if(x+scan.w>0&&x<1280){ctx.save();ctx.beginPath();ctx.rect(x,scan.y,scan.w,scan.h);ctx.clip();const y=scan.y+(.5-.5*Math.cos(facility.time*1.5))*scan.h;ctx.fillStyle='#b883ff22';ctx.fillRect(x,y-18,scan.w,36);ctx.fillStyle='#d5b1ff9c';ctx.fillRect(x,y-2,scan.w,4);ctx.restore();}}
 if(facility.config.wind&&animated){ctx.save();ctx.strokeStyle=facility.config.palette==='crimson'?'#d0afb51c':'#d7c4ff20';ctx.lineWidth=1.5;for(let i=0;i<8;i++){const x=((i*237+facility.time*26-camera*.07)%1500+1500)%1500-100,y=80+(i*49)%265;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+17,y-3);ctx.stroke();}ctx.restore();}
 for(const c of facility.controls){const x=c.x-camera;if(x< -40||x>1320)continue;ctx.save();ctx.fillStyle=facility.config.palette==='crimson'?'#39212b':'#ded7ea';ctx.strokeStyle=facility.config.palette==='crimson'?'#171319':'#2b203d';ctx.lineWidth=4;ctx.beginPath();ctx.roundRect(x-23,419,46,53,6);ctx.fill();ctx.stroke();let on=c.type==='cargo'?facility.cargoRunning:c.type==='barrier'?!facility.gateOpen:facility.powerOn;ctx.fillStyle=on?color:'#58616e';ctx.fillRect(x-13,432,26,13);ctx.fillStyle=ctx.strokeStyle;ctx.fillRect(x-12,454,24,5);if(nearest===c){ctx.strokeStyle=color;ctx.lineWidth=2;ctx.strokeRect(x-28,414,56,63);}ctx.restore();}
}
export function drawLiftTransition(ctx,facility){const lift=facility.lift;if(!lift)return;const f=lift.time/lift.duration;ctx.save();ctx.fillStyle=`rgba(15,12,20,${Math.min(.98,f*1.4)})`;ctx.fillRect(0,0,1280,724);ctx.fillStyle='#f3d7a3';ctx.textAlign='center';ctx.font='600 27px sans-serif';ctx.fillText('升降台上行',640,330);ctx.font='14px sans-serif';ctx.fillStyle='#bea59a';ctx.fillText(`前往王座大厅 · ${Math.round(f*100)}%`,640,366);ctx.fillStyle='#ed4857';ctx.fillRect(480,390,320*f,4);ctx.restore();}
