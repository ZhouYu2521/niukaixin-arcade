// Scene entrances stay hidden until the player reaches their physical source.
// The trigger is latched: retreating never rewinds an opened door or vault.
const RADII={door:480,vault:520,air:600,edge:500};
export function armEnemyAmbush(b,entry){
 if(!entry)return entry;
 const anchorX=entry.mode==='door'?entry.door.x+entry.door.w/2:entry.mode==='vault'?entry.wall.supportX:entry.target.x;
 entry.ambush={version:1,anchorX,radius:RADII[entry.mode],triggered:false};
 return entry;
}
export function waitForEnemyAmbush(b,e){
 const en=e.entry,a=en?.ambush;if(!a||a.triggered)return false;
 // Forward travel can cross the threshold in a single update. A source behind
 // the player must still trigger so a fast dash cannot permanently lock a wave.
 if(b.x>=a.anchorX-a.radius){a.triggered=true;a.triggerTime=b.run?.time??0;return false;}
 en.hidden=true;e.ai=null;e.guard=false;e.locomoting=false;
 return true;
}
export function validEnemyAmbush(en){
 const a=en?.ambush;if(a===undefined)return true; // Existing saves keep their route.
 if(!a||a.version!==1||!Number.isFinite(a.anchorX)||a.anchorX<100||a.anchorX>12000||a.radius!==RADII[en.mode]||typeof a.triggered!=='boolean')return false;
 const source=en.mode==='door'?en.door?.x+en.door?.w/2:en.mode==='vault'?en.wall?.supportX:null;
 if(source!==null&&a.anchorX!==source)return false;
 if(a.triggered)return Number.isFinite(a.triggerTime)&&a.triggerTime>=0;
 return a.triggerTime===undefined&&en.phase==='delay'&&en.phaseTime===0&&en.elapsed===0&&en.hidden===true;
}
