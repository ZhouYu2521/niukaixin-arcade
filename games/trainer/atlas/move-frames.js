// Play the PMD cel timings before and after its contact frame, in sync with this skill.
function nativeActionFrame(clip,t){
  const [offset,[start,contact,release,end],hit,durations]=clip;
  if(t<start || t>=end)return null;
  if(t>=contact && t<release)return offset+hit;
  const lead=t<contact, first=lead?0:hit, last=lead?Math.max(hit,1):durations.length;
  const fraction=lead?(t-start)/(contact-start):(t-release)/(end-release);
  let elapsed=fraction*durations.slice(first,last).reduce((sum,d)=>sum+d,0);
  for(let i=first;i<last;i++){
    elapsed-=durations[i];
    if(elapsed<0)return offset+i;
  }
  return offset+last-1;
}
function kantoActorFrame(score,position,key,pose,duration=1350,spriteId=score.id) {
  const own=key==='self', ally=own||key.startsWith('ally');
  if(pose.frameOverride!==undefined)return pose.frameOverride;
  if(pose.walkDistance!==undefined){
    const walk=moveAnchors[spriteId][4];
    if(walk){
      const [offset,ticks]=walk;
      const bounds=moveAnchors[spriteId][1][offset];
      const stride=Math.max(26,Math.min(52,(bounds[2]-bounds[0])*1.6));
      let step=(Math.abs(pose.walkDistance)/stride%1)*ticks.reduce((a,b)=>a+b,0);
      for(let i=0;i<ticks.length;i++){
        step-=ticks[i];
        if(step<0)return offset+i;
      }
      return offset;
    }
  }
  let row = 0, col = Math.floor(position*duration/140)%4;
  if(score.branchPreview)return col;
  if (score.slot==='skill' && score.id===8){
    const tuck=own && (spriteId===8?36:moveAnchors[spriteId][5]);
    if(tuck){
      if(position<.08 || position>=.94)return col;
      if(position<.29)return tuck+Math.min(3,Math.floor((position-.08)/.055));
      if(position<.76)return tuck+(position>=.55 && position<.60?5:4);
      return tuck+Math.max(0,3-Math.floor((position-.76)/.046));
    }
    if(key==='primary' && position>=.26 && position<.44){
      return 8+Math.min(3,Math.floor((position-.26)/.046));
    }
  }
  if(!own && score.status.some(mark=>mark.symbol==='sleep' && position>=mark.start &&
      (mark.role===key || mark.role==='foes' && score.targets.includes(key)))){
    return 7*4+Math.floor(position*5)%4;
  }
  const clip=own && score.slot==='skill' && (score.actorClip??moveAnchors[spriteId][2]);
  if(clip){
    // Each follow-up plays a new wind-up and strike, including the second ground wave.
    let local=position;
    if(score.id===30 && position>=.54)local-=.36;
    if(score.id===31 && position>=.43)local-=.21;
    if(score.id===149 && position>=.49)local-=position>=.67 ? .36 : .18;
    const frame=nativeActionFrame(clip,local);
    if(frame!==null)return frame;
    if(local>=clip[1][3])return Math.floor((local-clip[1][3])*duration/140)%4;
    return col;
  }
  if(score.slot==='basic' && own && !pose.form){
    for(const clip of score.timing.clips){
      const frame=nativeActionFrame(clip,position);
      if(frame!==null)return frame;
    }
    return col;
  }
  if (pose.hurt && !ally) { row = 4; col = 2; }
  return row*4+col;
}
