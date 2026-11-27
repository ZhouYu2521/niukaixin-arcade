// 距离以图鉴舞台像素计算，站位使用本次出手帧和对手朝向自己的轮廓。
function kantoBasicStance(id,targetId,mode){
  const source=moveAnchors[id], target=moveAnchors[targetId];
  const [offset,,ticks]=source[3];
  const rim=Math.max(...source[1].slice(offset,offset+ticks.length).map(frame=>frame[2]));
  const enemyRim=Math.max(...target[1].slice(0,4).map(frame=>frame[2]));
  const gap=mode==='reach'?29:[92,108,114].includes(Number(id))?8:0;
  // 蛇头、地鼠的短爪与袋兽的拳峰在小拉达鼻尖的上、下方掠过。
  // 按最接近的实色像素收紧脚距，在整套连击中沿用同一落脚点。
  const inset=Number(targetId)===19 && mode==='body'?({24:7,50:5,115:4,130:6}[id]||0):0;
  return rim+enemyRim+gap-inset;
}
function kantoBasicScore(id,entry){
  const mode=entry.rangeMode;
  const source=moveAnchors[id], [offset,releaseCel,ticks]=source[3];
  let hit=releaseCel;
  if(mode==='body' || mode==='dash'){
    // 投射物的释放帧常早于拳脚伸到最远处。按伸展的第一帧判定接触。
    for(let i=releaseCel+1;i<ticks.length;i++){
      if(source[1][offset+i][2]>source[1][offset+hit][2])hit=i;
    }
  }
  const millis=frames=>frames.reduce((sum,n)=>sum+n,0)*1000/60;
  const wind=Math.min(320,Math.max(110,millis(ticks.slice(0,hit))));
  const recover=Math.min(230,Math.max(95,millis(ticks.slice(hit))));
  const projectile=mode==='projectile', near=['body','reach','dash'].includes(mode);
  const gather=near && mode!=='dash'?170:0;
  const hits=Number(/ × (\d+)/.exec(entry.power)?.[1] ?? 1);
  const flight=projectile?290:0, beat=wind+recover;
  const end=gather+beat*hits;
  const duration=Math.max(end,gather+beat*(hits-1)+wind+flight+180)+35;
  const clips=[],releases=[],contacts=[];
  for(let i=0;i<hits;i++){
    const start=gather+beat*i,attack=start+wind;
    const release=attack/duration;
    clips.push([offset,[start/duration,release,release,(start+beat)/duration],hit,ticks]);
    releases.push(release);
    if(mode!=='self' && mode!=='copy')contacts.push((attack+flight)/duration);
  }
  return {kind:'basic',motif:mode,rangeMode:mode,castRange:entry.castRange,targets:mode==='self'?['self']:['primary'],
    shape:'single',pattern:'',hits,timing:{clips,clip:clips[0],gather:gather/duration,releases,contacts,
    release:releases[0],contact:contacts[0]??releases[0],duration}};
}
function kantoBasicPose(s,t,actors){
  const {self,primary}=actors, {rangeMode:mode,timing}=s;
  if(['body','reach','dash'].includes(mode)){
    const dash=mode==='dash';
    const stance=kantoBasicStance(s.id,s.targetId||19,mode);
    const distance=dash?Math.max(0,Math.min(37,s.castRange-stance)):22;
    const start=dash?Math.max(0,timing.release-145/timing.duration):0;
    const end=dash?timing.release:timing.gather;
    const u=Math.max(0,Math.min(1,(t-start)/(end-start)));
    const advance=dash?u*u: u;
    self.x=primary.x-stance-distance*(1-advance);
    self.y=primary.y;
    if(!dash && t<end)self.walkDistance=distance*advance;
  }else if(mode==='projectile' || mode==='copy'){
    const dy=primary.y-self.y, reach=s.castRange+(mode==='projectile'?1:0);
    self.x=Math.max(self.x,primary.x-Math.floor(Math.sqrt(Math.max(0,reach*reach-dy*dy))));
    if(mode==='copy' && t>=timing.release)self.form='primary';
  }else if(mode==='self'){
    const u=Math.min(1,t/Math.max(.01,timing.clip[1][3]));
    self.groundY=self.y;
    self.y-=Math.round(14*4*u*(1-u));
  }
  for(const at of timing.contacts)if(t>=at)primary.damageAt=at;
  return actors;
}
