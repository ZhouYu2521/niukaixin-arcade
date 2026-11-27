import {DURATIONS} from './fight-rig-model.js';
import {playbackEvents} from './combat-feedback.js';
export function createPlayback(){return {time:0,pause:0,nextHit:0,nextEvent:0,lastHit:null,impactAge:99,lastFeedback:null,feedbackAge:99,done:false};}
export function playbackAt(action,time,context={}){
 const t=Math.max(0,Math.min(time,DURATIONS[action])),events=playbackEvents(action,context),consumed=events.filter(e=>e.time<=t),hits=consumed.filter(e=>e.kind!=='defense'),lastHit=hits.at(-1)??null,lastFeedback=consumed.filter(e=>e.kind==='defense').at(-1)??null;
 return {time:t,pause:0,nextHit:hits.length,nextEvent:consumed.length,lastHit,impactAge:lastHit?t-lastHit.time:99,lastFeedback,feedbackAge:lastFeedback?t-lastFeedback.time:99,done:false};
}
// Consume wall time including each hit stop. Context gates counterattacks.
export function advancePlayback(action,state,delta,loop=false,context={}){
 let s={...state},remaining=Math.max(0,Number.isFinite(delta)?delta:0);
 const events=playbackEvents(action,context),triggered=[],duration=DURATIONS[action];s.nextEvent??=s.nextHit;
 while(remaining>1e-10&&!s.done){
  if(s.pause>0){const used=Math.min(remaining,s.pause);s.pause-=used;s.impactAge+=used;s.feedbackAge+=used;remaining-=used;continue;}
  const next=events[s.nextEvent],untilEnd=duration-s.time,untilHit=next?Math.max(0,next.time-s.time):Infinity;
  if(untilHit<=remaining&&untilHit<=untilEnd){
   s.time=next.time;s.impactAge+=untilHit;s.feedbackAge+=untilHit;remaining-=untilHit;s.nextEvent++;
   if(next.kind==='defense'){s.lastFeedback=next;s.feedbackAge=0;}else{s.nextHit++;s.lastHit=next;s.impactAge=0;}
   s.pause=next.hitPause??0;triggered.push(next);continue;
  }
  const used=Math.min(remaining,untilEnd);s.time+=used;s.impactAge+=used;s.feedbackAge+=used;remaining-=used;
  if(s.time>=duration){if(loop)s=createPlayback();else s.done=true;}
 }
 return {state:s,events:triggered};
}
