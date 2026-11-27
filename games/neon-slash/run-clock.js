// A monotonic, persisted play clock independent of simulation frame clamping.
export const recordedSeconds=run=>Math.max(0,Number.isFinite(run.activeTime)?run.activeTime:Number.isFinite(run.time)?run.time:0);
export function formatRunTime(seconds){const total=Math.floor(Math.max(0,seconds)),h=Math.floor(total/3600),m=Math.floor(total/60)%60,s=total%60;return (h?String(h).padStart(2,'0')+':':'')+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');}
export class ActiveRunClock{
 constructor(){this.run=null;this.last=null;this.active=false;}
 sync(run,now,active){
  if(!run||!Number.isFinite(now))return;
  if(this.run!==run){this.run=run;this.last=now;this.active=!!active;run.activeTime=recordedSeconds(run);return;}
  const elapsed=Math.max(0,now-this.last)/1000;
  if(this.active)run.activeTime=recordedSeconds(run)+elapsed;
  this.last=Math.max(this.last,now);this.active=!!active;
 }
}
