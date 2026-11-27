// Resolve pursuit and spacing into ONE destination. Applying a repulsion after
// pursuit made the two movements fight, often reversing by a fraction of a pixel.
export function spacedMobDestination(b,e,x,y){
 const desiredX=x;
 let lower=-Infinity,upper=Infinity;
 for(const other of b.living){
  if(other===e||other.entry)continue;
  if(Math.abs(y-other.y)>=18||Math.abs(e.y-other.y)>=32)continue;
  const side=e.x===other.x?(e.id<other.id?-1:1):Math.sign(e.x-other.x);
  if(side<0)upper=Math.min(upper,other.x-135);
  else lower=Math.max(lower,other.x+135);
 }
 // A squeezed lane can have no valid gap. Wait / finish changing lanes instead
 // of letting the last iterated neighbour override the opposite constraint.
 x=lower>upper?e.x:Math.max(lower,Math.min(upper,x));
 // Spacing alone must not push a fighter through the player. Crossing the
 // centre is reserved for an explicit depth route with an opposite-side goal.
 if((e.x-b.x)*(desiredX-b.x)>0&&Math.abs(desiredX-b.x)>=60&&(x-b.x)*Math.sign(e.x-b.x)<35)x=e.x;
 return {x,y};
}

// A personal-space constraint is a route obstacle, not a permanent waiting
// position. Keep a depth lane until the fighter can actually select an attack.
export function meleeApproachDestination(b,e,x,y,dt,routing=false){
 const s=e.tactical,spaced=spacedMobDestination(b,e,x,y);
 if(s.approachLane&&s.approachLane.routing!==routing)s.approachLane=null;
 if(s.approachLane&&!routing)s.approachLane.y=Math.max(520,Math.min(638,b.y+s.approachLane.offset));
 if(routing&&Math.abs(x-e.x)<25){s.approachLane=null;s.blockedApproach=0;return spaced;}
 const wanted=x-e.x,allowed=(s.approachLane?spacedMobDestination(b,e,x,s.approachLane.y):spaced).x-e.x;
 const blocked=Math.abs(wanted)>24&&(allowed*Math.sign(wanted)<Math.min(24,Math.abs(wanted)));
 s.blockedApproach=blocked?(s.blockedApproach??0)+dt:0;
 if((!s.approachLane&&s.blockedApproach>.3)||s.blockedApproach>1.2){
  const reach=e.type==='pipe'?40:e.type==='hammer'?30:22;
  const candidates=(routing?[520,638,b.y-58,b.y+58]:[b.y-reach,b.y+reach,b.y-reach/2,b.y+reach/2,b.y]).map(v=>Math.max(520,Math.min(638,v))).filter(v=>!routing||Math.abs(v-b.y)>=38);
  const obstacles=b.living.filter(a=>a!==e&&Math.abs(a.x-e.x)<500);
  const score=lane=>Math.min(80,...obstacles.map(a=>Math.abs(lane-a.y)))-Math.abs(lane-e.y)*.08;
  const lane=candidates.sort((a,z)=>score(z)-score(a))[0];
  s.approachLane={y:lane,offset:lane-b.y,routing};s.blockedApproach=0;
 }
 if(!s.approachLane)return spaced;
 // Separate vertically before passing; avoid turning back toward the old
 // blocked X coordinate while taking the first step out of the crowd.
 const lane=s.approachLane.y;
 if(Math.abs(e.y-lane)>3)return {x:e.x,y:lane};
 return spacedMobDestination(b,e,x,lane);
}

// Enter and exit different bands, so reaching the minimum shooting distance
// cannot alternate pursuit and withdrawal on consecutive frames.
export function retreatDestination(e,distance,threshold,playerX,side){
 const motion=e.mobMotion??={};
 if(!motion.retreat&&distance<threshold)motion.retreat=true;
 if(motion.retreat&&distance>=threshold+55)motion.retreat=false;
 return motion.retreat?playerX-side*(threshold+90):null;
}
