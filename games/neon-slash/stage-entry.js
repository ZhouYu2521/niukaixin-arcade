import {samplePose,solveRig} from './hero/original-rig-model.js';
import {sampleReferencePose} from './hero/skill-pose-authoring.js?v=20261022-burst-4';
export const STAGE_ENTRY=Object.freeze({duration:6.4,focusEnd:1.1,openEnd:2.3,jumpStart:2.95,jumpDuration:29/30,revealStart:3.25,revealEnd:5,returnStart:5.4,flashDuration:.12,flashSpacing:.22,flashPeak:.025,farZoom:.74,doorZoom:1.4,jumpHeight:105});
const clamp=t=>Math.max(0,Math.min(1,t)),mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>{t=clamp(t);return t*t*t*(t*(t*6-15)+10);};
const phase=(t,a,b)=>clamp((t-a)/(b-a));
export function stageEntryFlash(time){
 const cfg=STAGE_ENTRY;let light=0;
 for(let i=0;i<2;i++){
  const age=time-cfg.revealEnd-i*cfg.flashSpacing;if(age<0||age>=cfg.flashDuration)continue;
  const pulse=age<cfg.flashPeak?smooth(age/cfg.flashPeak):1-smooth((age-cfg.flashPeak)/(cfg.flashDuration-cfg.flashPeak));
  light=Math.max(light,pulse);
 }
 return light;
}
export function createStageEntry(b,door){return {elapsed:0,door:{...door},heroX:b.x,heroY:b.y,camera:b.camera};}
export function stepStageEntry(entry,dt){entry.elapsed=Math.min(STAGE_ENTRY.duration,entry.elapsed+Math.max(0,dt));return entry.elapsed>=STAGE_ENTRY.duration;}
export function stageEntryState(entry){
 const cfg=STAGE_ENTRY,t=entry.elapsed,door=entry.door,doorX=door.x+door.w/2,doorY=door.y+door.h/2;
 const focus=smooth(t/cfg.focusEnd),open=smooth(phase(t,cfg.focusEnd,cfg.openEnd));
 const jump=phase(t,cfg.jumpStart,cfg.jumpStart+cfg.jumpDuration),travel=smooth(jump);
 const follow=smooth(phase(t,cfg.jumpStart,cfg.jumpStart+cfg.jumpDuration)),back=smooth(phase(t,cfg.returnStart,cfg.duration));
 const zoom=mix(mix(cfg.farZoom,cfg.doorZoom,focus),1,back);
 const focusX=mix(mix(entry.camera+640/cfg.farZoom,doorX,focus),entry.heroX,follow);
 const focusY=mix(mix(362,doorY,focus),entry.heroY-112,follow);
 const centerX=mix(focusX,entry.camera+640,back),centerY=mix(focusY,362,back);
 const tx=640-(centerX-entry.camera)*zoom,ty=362-centerY*zoom;
 const bar=Math.max(0,ty,724-(ty+724*zoom));
 return {time:t,open,zoom,tx,ty,left:-tx/zoom,viewWidth:1280/zoom,bar,
  label:t<cfg.focusEnd?'聚焦入口':t<cfg.openEnd?'大门开启':t<cfg.jumpStart?'门后剪影':jump<1?'跃出门口':t<cfg.revealEnd?'显现原色':t<cfg.returnStart?'显形闪光':'镜头接回',
  actor:{x:mix(doorX,entry.heroX,travel),y:mix(door.y+door.h-3,entry.heroY,travel)-4*cfg.jumpHeight*jump*(1-jump),scale:mix(.56,1,travel),inside:t<cfg.jumpStart,visible:t>=cfg.openEnd,alpha:smooth(phase(t,cfg.openEnd,cfg.openEnd+.25)),color:smooth(phase(t,cfg.revealStart,cfg.revealEnd)),flash:stageEntryFlash(t),jump,sourceTime:jump*cfg.jumpDuration},
 };
}
export function stageEntryPose(entry){
 const state=stageEntryState(entry),t=entry.elapsed,cfg=STAGE_ENTRY,rest=samplePose('idle',0);
 const air=sampleReferencePose('airborne',state.actor.sourceTime);
 // Reuse the existing complete airborne pose, with short blends at the ends.
 // All root travel is handled by the cinematic, never baked into bone lengths.
 const weight=smooth(phase(t,cfg.jumpStart-.16,cfg.jumpStart+.12))*(1-smooth(phase(t,cfg.jumpStart+cfg.jumpDuration-.1,cfg.jumpStart+cfg.jumpDuration+.28)));
 const pose=Object.fromEntries(Object.keys(rest).map(k=>[k,mix(rest[k]??0,air[k]??rest[k]??0,weight)]));
 pose.rootY=0;
 return {pose,nodes:solveRig(pose)};
}
