// Transient event queue only. Never serialized and independent of game random state.
export function emitCombatSound(b,cue,options={}){
 const events=b.audioEvents??=[];
 events.push({cue,x:options.x??b.x,...options});
 if(events.length>96)events.splice(0,events.length-96);
}
export function clearCombatSounds(b){b.audioEvents=[];}
