// Distinct magnetic poles, continuous range checks and an ally-hit-triggered shared response timer.
const magnetonArt=(()=>{
 const clamp=x=>Math.max(0,Math.min(1,x)),ramp=(p,a,b)=>clamp((p-a)/(b-a));
 const alive=a=>a&&a.hp>0&&!a.hidden,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const enemies=as=>['E','B','C'].map(k=>as[k]).filter(alive);
 function sheet(api,k,t,x,y,sx=1,sy=1,slope=0){if(t<0||t>1)return;const im=api.image('move-art/magneton-'+k+'.png');if(!im.naturalWidth)return;
  const f=Math.round(t*25),cols=im.naturalWidth/202,c=api.layers;c.save();c.translate(Math.round(x),Math.round(y));c.transform(sx,slope,0,sy,0,0);c.sprite(im,f%cols*202,Math.floor(f/cols)*148,202,148,-67,-72,202,148);c.restore();}
 function layout(as,plan){const {S,A,F,E,B,C}=as;Object.assign(S,{x:85,y:106,magBranch:plan.branch,magTrait:plan.slot==='trait'});
  if(E)Object.assign(E,{x:plan.branch===0&&plan.slot==='trait'?181:187,y:105});if(B)Object.assign(B,{x:209,y:118});if(C)Object.assign(C,{x:270,y:86});
  if(A)Object.assign(A,{x:113,y:121});if(F)Object.assign(F,{x:77,y:88});for(const a of Object.values(as))a.cleanHud=true;
 }
 function pose(a,f){a.frame=f;a.spriteOffsetX=-a.face*moveAnchors[a.id][1][f][4];}
 function ports(a){const [x,y]=a.body,d=a.face;return [[x+4*d,y-6],[x-6*d,y+2],[x+8*d,y+3]];}
 function edge(a,b){return [b.bounds[b.x>=a.x?0:2],b.body[1]];}
 function ray(api,k,t,start,end){const [x,y]=start,[tx,ty]=end;sheet(api,k,t,x,y,(tx-x)/112,1,(ty-y)/112);}
 function wound(b,n){if(!alive(b))return;const blocked=Math.min(n,Math.max(0,b.shield||0));if(blocked)b.shield-=blocked;b.hp=Math.max(0,b.hp-n+blocked);}
 function react(as,a,b,when){
  const s=as.S;if(!alive(s)||s.magBranch!==1||!alive(b)||!['A','F'].includes(a.key)||!enemies(as).includes(b)||dist(a,s)>60||when<(s.magNext||0))return;
  const types=a.types??reviewRoster.find(m=>m.id===a.id)?.types;if(!types?.includes('电'))return;
  s.magNext=when+640;(s.magResponses??=[]).push({b,time:when,hit:false});
 }
 function resolve(as){const s=as.S;
  for(const shot of s.magEnemyShots||[]){if(!shot.hit&&s.magClock>=shot.time+115){shot.hit=true;wound(shot.target,5);}}
  for(const shot of s.magResponses||[]){
  if(!shot.hit&&s.magClock>=shot.time+115){shot.hit=true;wound(shot.b,7);}
 }}
 function attack(as,a,b,k,p,live,fx,api,dt,start=as.S.magStart){
  const cfg={arc:[145,14],metal:[150,14],cannon:[165,24],ally:[130,6],neutral:[130,6]},[range,amount]=cfg[k];
  if(!alive(b)||dist(a,b)>range)return;
  const own=a===as.S,hit=k==='ally'||k==='neutral'?.30:.54,dir=Math.sign(b.x-a.x)||1;a.face=dir;
  if(p>=hit){const valid=alive(b);wound(b,amount);if(valid&&!own)react(as,a,b,start+hit*dt);}
  if(!live)return;
  if(own)pose(a,p<.12?36:p<.27?39:p<.41?40:p<.63?41:44);
  else a.frame=api.cel(a,p,hit,false);
  fx.push(()=>{
   const ends=edge(a,b),q=own?p:p*.54/hit;
   const sources=own?ports(a):[a.head];
   if(k==='arc'){for(const [i,pt] of sources.entries()){
    const u=i===0?.98:1.02;ray(api,'arc',q,pt,[ends[0],ends[1]+(i-1)*1.5]);if(q<.23)sheet(api,'charge',ramp(q,.01,.23)*u,...pt);
   }}else{const pt=sources[0];
    if(q<.29)sheet(api,'charge',ramp(q,.02,.29),...pt);
    ray(api,k==='neutral'?'metal':k==='ally'?'arc':k,q,pt,ends);}
   if(p>=hit&&p<hit+.18)sheet(api,'hit',ramp(p,hit,hit+.18),...ends,dir*(k==='cannon'?1.35:.9),k==='cannon'?1.35:.9);
  });
 }
 function walk(as,a,dir,p,live,dt){const s=as.S,old=a.x;
  let budget=dt*p/1000,dx=a.x-s.x,dy=a.y-s.y;
  const reach=Math.abs(dy)<=60?Math.sqrt(Math.max(0,3600-dy*dy)):-1;
  const cuts=reach<0?[]:[(-reach-dx)*dir,(reach-dx)*dir].filter(x=>x>1e-8).sort((a,b)=>a-b);
  let offset=0;
  for(const limit of [...cuts,Infinity]){
   const sample=dx+(offset+.001)*dir,slow=s.magBranch===0&&alive(s)&&sample*sample+dy*dy<=3600;
   const rate=slow?26:57,travel=Math.min(limit-offset,budget*rate);offset+=travel;budget-=travel/rate;if(budget<.000001)break;
  }
  a.x=old+dir*offset;a.face=dir;a.magStride=(a.magStride||0)+offset;if(live&&offset>0)a.walk=a.magStride;
 }
 function inNet(s,b,when){return s.magNet&&when>=s.magNet.from&&when<s.magNet.until&&dist(s.magNet,b)<=50.00001;}
  function circleEdges(a,ra,b,rb){
    const d=dist(a,b);
    if(!d||d>ra+rb||d<Math.abs(ra-rb))return [];
    const dx=(b.x-a.x)/d,dy=(b.y-a.y)/d,along=(ra*ra-rb*rb+d*d)/(2*d);
    const h=Math.sqrt(Math.max(0,ra*ra-along*along)),x=a.x+along*dx,y=a.y+along*dy;
    return [{x:x-h*dy,y:y+h*dx},{x:x+h*dy,y:y-h*dx}];
  }
  function netCenter(actors,radius=50,reach=150){
    const targets=enemies(actors),points=[],edges=[];
    for(const [i,b] of targets.entries()){
      edges.push(...circleEdges(actors.S,reach,b,radius));
      for(const c of targets.slice(i+1)){
        points.push({x:(b.x+c.x)/2,y:(b.y+c.y)/2});
        edges.push(...circleEdges(b,radius,c,radius));
      }
    }
    let best=null,score=0;
    for(const pt of [...points,...targets,...edges]){
      if(dist(actors.S,pt)>reach+.00001)continue;
      const count=targets.filter(b=>dist(b,pt)<=radius+.00001).length;
      if(count>score){best=pt;score=count;}
    }
    return best;
  }
 function net(as,p,live,fx,api,dt){
  const s=as.S,center=netCenter(as);if(!center)return;
  if(p>=.45)s.magNet={x:center.x,y:center.y,from:s.magStart+dt*.45,until:s.magStart+dt*.45+2100};
  if(live){pose(s,p<.22?36:p<.43?40:p<.66?41:45);fx.push(()=>{const src=ports(s)[1];if(p<.26)sheet(api,'charge',ramp(p,0,.26),...src);
   if(p<.64)ray(api,'counter',p*.54/.45,src,[center.x,center.y-2]);});}
 }
 function enemyVolley(as,b,target,p,live,fx,api,dt){
  if(!alive(target))return;const s=as.S,end=s.magClock;
  let time=Math.max(s.magStart,b.magNextAttack??0),last=-Infinity;
  while(time<=end){(s.magEnemyShots??=[]).push({source:b,target,time,hit:false});last=time;b.magFired=(b.magFired||0)+1;time+=inNet(s,b,time)?810:380;}
  b.magNextAttack=time;
  if(live&&end-last<180){b.face=Math.sign(target.x-b.x)||-1;b.frame=api.cel(b,.45+(end-last)/900,.49,false);}
 }
 function apply(as,e,p,live,fx,plan,dt,api){
  if(plan.mon.id!==82)return false;const s=as.S,a=as[e.from],b=as[e.to],g=plan.beats?.find(g=>g.includes(e))??[e];
  if(g[0]===e){s.magStart=s.magClock||0;s.magClock=s.magStart+p*dt;}
  if(alive(a)){
   const word=e.word,kinds={磁铁齐射:'arc',光炮:'metal',电磁炮:'cannon',电击:'ally',星屑:'neutral'};
   if(kinds[word])attack(as,a,b,kinds[word],p,live,fx,api,dt);
   else if(word==='连电击'){
    attack(as,a,b,'ally',Math.min(1,2*p),live&&p<.5,fx,api,dt/2);
    if(p>=.5)attack(as,a,b,'ally',2*p-1,live,fx,api,dt/2,s.magStart+dt*.5);
   }
   else if(word==='靠近'||word==='离开')walk(as,a,word==='靠近'?-1:1,p,live,dt);
   else if(word==='布网')net(as,p,live,fx,api,dt);
   else if(word==='连射')enemyVolley(as,a,b,p,live,fx,api,dt);
   else if(word==='远离'){const x=a.x;a.x=x+(165-x)*p;a.face=Math.sign(165-x)||a.face;if(live)a.walk=Math.abs(a.x-x);}
   else if(word!=='旁观')return false;
  }
  if(g.at(-1)===e)resolve(as);return true;
 }
 function floor(as,time,api){const s=as.S,t=time%1000/1000;
  if(alive(s)&&s.magBranch===0&&(s.magTrait||enemies(as).some(b=>dist(s,b)<=60)))sheet(api,'field',t,s.x,s.y);
  if(s.magNet&&s.magClock<s.magNet.until)sheet(api,'net',t,s.magNet.x,s.magNet.y);}
 function status(as,time,api){const s=as.S,t=time%650/650;
  for(const b of enemies(as)){if(!b.body)continue;if(alive(s)&&s.magBranch===0&&dist(s,b)<=60)sheet(api,'slow',t,b.x,b.y-1);
   if(inNet(s,b,s.magClock))sheet(api,'bound',t,b.body[0],b.body[1]-1);}
  for(const shot of s.magEnemyShots||[]){const age=s.magClock-shot.time;if(age<0||age>215||!shot.source.body||!shot.target.body)continue;
   const end=edge(shot.source,shot.target);ray(api,'metal',age/215,shot.source.head,end);if(age>=115)sheet(api,'hit',(age-115)/100,...end);}
  if(!alive(s)||!s.body)return;
  for(const sh of s.magResponses||[]){const age=s.magClock-sh.time;if(age<0||age>215||!sh.b.body)continue;
   const pt=ports(s)[2],end=edge(s,sh.b);if(age<95)sheet(api,'charge',age/95,...pt);
   ray(api,'counter',age/215,pt,end);if(age>=115)sheet(api,'hit',(age-115)/100,...end);}
 }
 return {layout,apply,floor,status};
})();
