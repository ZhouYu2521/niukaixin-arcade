// Actor state is rebuilt along the replay timeline, so scrubbing and replay share one clock.
const mewtwoArt=(()=>{
 const clamp=x=>Math.max(0,Math.min(1,x)),ramp=(p,l,h)=>clamp((p-l)/(h-l)),mix=(a,b,t)=>a+(b-a)*t;
 const alive=a=>a&&!a.hidden&&a.hp>0,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const foes=as=>['E','B','C'].map(k=>as[k]).filter(alive);
 const attack=a=>a.attack??((a.baseAttack??baseProfiles[a.id][0][1])*(1+.25*(a.statStages?.attack||0)));
 const high=(arr,s)=>arr.sort((a,b)=>attack(b)-attack(a)||dist(a,s)-dist(b,s))[0];
 function sheet(api,k,t,x,y,sx=1,sy=1,angle=0){
  if(t<0||t>1)return;const im=api.image('move-art/mewtwo-'+k+'.png');if(!im.naturalWidth)return;
  const f=Math.round(t*25),cols=im.naturalWidth/176,c=api.layers;c.save();c.translate(Math.round(x),Math.round(y));
  c.rotate(angle);c.scale(sx,sy);c.sprite(im,f%cols*176,Math.floor(f/cols)*92,176,92,-39,-46,176,92);c.restore();}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 // Progress derives from the selected beat so seeking recreates the exact impact.
 function focus(caster,target,dark){
  caster.mCamera={x:target.x,y:target.y-12,dark,kick:0,bend:0};
 }
 function contact(caster,target,p,hit,span,strength,fx,api){
  const u=(p-hit)/span;
  if(u<0||u>=1)return;
  const cam=caster.mCamera,decay=(1-u)**2;
  cam.dark=Math.max(cam.dark,.28*strength*decay);
  if(!reduced.matches){
   cam.kick=strength*decay*Math.cos(u*12);
   cam.bend=strength*Math.sin(Math.PI*u)**.7;
   target.mSquash=strength*decay*Math.cos(u*7);
   target.flying=strength*5*Math.sin(Math.PI*u)**2;
  }
  fx.push(()=>{
   if(!target.body)return;
   const im=api.image('move-art/mewtwo-lens.png'),frame=Math.round(u*25);
   const scale=.44+.55*strength,w=112*scale,h=80*scale;
   api.layers.sprite(im,frame%5*112,Math.floor(frame/5)*80,112,80,
     target.body[0]-w/2,target.body[1]-h/2,w,h);
  });
 }
 function camera(layers,cam){
  if(!cam||reduced.matches)return;
  const zoom=1+.065*cam.dark+.035*Math.abs(cam.kick);
  layers.translate(cam.x+Math.round(cam.kick*3),cam.y-Math.round(cam.kick*2));
  layers.scale(zoom,zoom);layers.translate(-cam.x,-cam.y);
 }
 function pose(a,f){a.frame=f;a.spriteOffsetX=-a.face*moveAnchors[a.id][1][f][4];}
 function fly(api,k,t,from,to){const dx=to[0]-from[0],dy=to[1]-from[1];sheet(api,k,t,mix(from[0],to[0],t),mix(from[1],to[1],t),1,1,Math.atan2(dy,dx));}
 function lock(as){const s=as.S,prev=as[s.mLock];if(alive(prev)&&dist(s,prev)<=145)return prev;
  const next=high(foes(as).filter(b=>dist(s,b)<=145),s);if(s.mLock!==next?.key){s.mChain=0;s.mLast=null;}s.mLock=next?.key;return next;}
 function record(as){const s=as.S;if(s.mSample)return;const e=high(foes(as),s);if(!e)return;
  const basic=e.basicAttack??kantoKits[e.id].basic;s.mSample={key:e.key,id:e.id,power:attack(e)*.8,basic};}
 function layout(as,plan){const {S,E,B}=as;Object.assign(S,{x:78,y:108,mRoute:plan.branch,mClock:0});
  if(E)Object.assign(E,{x:153,y:109,baseAttack:plan.branch?18:40});
  if(B)Object.assign(B,{id:plan.branch?25:B.id,x:187,y:91,baseAttack:plan.branch?32:24});
  if(!plan.branch&&plan.slot==='skill'&&E)E.hp=47;
  if(plan.branch&&plan.slot==='skill'&&E)E.maxHp=200;
  for(const a of Object.values(as))a.cleanHud=true;if(plan.branch){record(as);projection(as);}else lock(as);}
 function damage(b,n,pierce=false){if(!alive(b))return;const shield=pierce?0:Math.min(n,b.shield||0);b.shield=(b.shield||0)-shield;
  b.hp=Math.max(0,b.hp-(n-shield)*100/(b.maxHp||100));}
 function caster(a,p,live,skill=false){if(!live)return;
  if(skill)pose(a,p<.12?36:p<.25?39:p<.44?42:p<.63?44:p<.80?43:48);
  else pose(a,p<.17?49:p<.30?51:p<.51?54:p<.72?57:60);}
 function mind(as,p,live,fx,api){const a=as.S,b=lock(as);if(!b)return;a.face=Math.sign(b.x-a.x)||a.face;
  const hit=.42,bonus=.67,next=a.mLast===b.key?(a.mChain||0)+1:1,extra=a.mPrimed||next>=3;
  if(p>=hit){damage(b,13);a.mLast=b.key;a.mChain=extra?0:next;a.mPrimed=false;}
  if(extra&&p>=bonus)damage(b,12);
  if(!live)return;
  focus(a,b,.40*Math.sin(Math.PI*ramp(p,.08,.62)));
  contact(a,b,p,hit,.21,.57,fx,api);
  if(extra)contact(a,b,p,bonus,.26,.99,fx,api);
  pose(a,mewtwoPressureMotion.pose(p,false));
  fx.push(()=>a.hand&&b.body&&mewtwoPressureMotion.basic(p,a.hand,b.body,extra,bonus,(_,key,...args)=>sheet(api,key,...args)));
 }
 function blades(as,p,live,fx,api){const a=as.S,b=lock(as);if(!b)return;
  a.face=Math.sign(b.x-a.x)||a.face;
  const hits=[.36,.56,.78];let allowed=3;
  for(let i=0;i<3;i++)if(p>=hits[i]&&alive(b)){
   damage(b,[13,15,23][i],true);
   if(!alive(b)){allowed=i+1;if(i===2)a.mPrimed=true;break;}
  }
  if(live){
   focus(a,b,.59*Math.sin(Math.PI*ramp(p,.03,.96)));
   hits.slice(0,allowed).forEach((h,i)=>contact(a,b,p,h,i===2?.21:.16,[.53,.74,1.18][i],fx,api));
   pose(a,mewtwoPressureMotion.pose(p,true));
   fx.push(()=>a.hand&&b.body&&mewtwoPressureMotion.blades(p,a.hand,b.body,a.face,hits,allowed,(_,key,...args)=>sheet(api,key,...args)));
  }
  if(!alive(b)&&p>=.93)b.hidden=true;
 }
 function active(as,a,b,p,live,fx,api,dt){if(!alive(b))return;const cast=.34,now=as.S.mStart+dt*cast;
  if(now<(a.mCdEnd||0))return;const marked=lock(as)===a;
  if(p>=cast){a.mCdStart=now;a.mCdEnd=now+2600*(marked?1.3:1);}
  if(live&&marked)focus(as.S,a,.32*Math.sin(Math.PI*ramp(p,.21,.82)));
  if(p>=.55)damage(b,4);if(!live)return;a.face=Math.sign(b.x-a.x)||a.face;a.frame=api.cel(a,p,cast,true);
  fx.push(()=>{if(p>=cast&&p<.55)fly(api,'ally',ramp(p,cast,.55),a.head,b.body);
   if(p>=.55&&p<.68)sheet(api,'hit',ramp(p,.55,.68),...b.body,.55,.55);});}
 function projection(as){
  const s=as.S, sample=s.mSample;
  if(!sample||as.D)return;
  as.D={key:'D',id:sample.id,mBorn:0,mProjection:true,mOwner:s,x:s.x+22,y:s.y+10,
   hp:1,frame:null,face:s.face,mark:'',cleanHud:true,untargetable:true};
 }
 function blade(as,a,b,p,live,fx,api,dt){
  if(!alive(b)||dist(a,b)>145)return;
  const hit=.45,follow=.79;a.face=Math.sign(b.x-a.x)||a.face;
  if(live)pose(a,p<.10?49:p<.17?51:p<.31?54:p<hit?55:p<.59?57:60);
  if(p>=hit)damage(b,13);
  const echo=as.D,sample=a.mSample,canFollow=echo&&sample&&alive(b)&&p>=hit;
  if(canFollow&&p>=follow){
   damage(b,sample.power);
   a.mEchoImpact={target:b.key,at:a.mStart+dt*follow};
  }
  if(!live)return;
  fx.push(()=>{
   if(p>=.13&&p<hit){
    const u=ramp(p,.13,hit),from=a.hand,to=b.body,dx=to[0]-from[0],dy=to[1]-from[1];
    const x=mix(from[0],to[0],u),y=mix(from[1],to[1],u)-10*Math.sin(Math.PI*u);
    sheet(api,'b-crescent',u,x,y,1,1,Math.atan2(dy-10*Math.PI*Math.cos(Math.PI*u),dx));
   }
   if(p>=hit&&p<.63)sheet(api,'b-cleave',ramp(p,hit,.63),...b.body,a.face,1);
  });
  focus(a,b,.23*Math.sin(Math.PI*ramp(p,.12,.92)));
  contact(a,b,p,hit,.18,.52,fx,api);
  if(canFollow)contact(a,b,p,follow,.18,.65,fx,api);
  if(canFollow){
   const u=ramp(p,hit,.98),contact=ramp(follow,hit,.98);
   echo.face=Math.sign(b.x-echo.x)||a.face;echo.frame=api.cel(echo,u,contact,false);
   if(u>.03&&u<.98)fx.push(()=>reviewNativeBasic.draw(api.layers,sample.basic,echo,b,u,contact,dt*(.98-hit),api.image,()=>{}));
  }
 }
 function pulse(a,b,p,live,fx,api){
  if(!alive(b)||dist(a,b)>145)return;
  const hit=.62;a.face=Math.sign(b.x-a.x)||a.face;
  if(p>=hit)damage(b,110);
  if(!live)return;
  focus(a,b,.78*ramp(p,.10,.58)*(1-ramp(p,.67,.95)));
  contact(a,b,p,hit,.35,1.30,fx,api);
  pose(a,p<.12?36:p<.29?38:p<.48?40:p<hit?42:p<.72?45:p<.85?46:48);
  fx.push(()=>{
   if(p>=.08&&p<.55)sheet(api,'b-reactor',ramp(p,.08,.55),...a.hand,.9,.9);
   if(p>=.43&&p<=.76){
    const from=a.hand,to=b.body,dx=to[0]-from[0],dy=to[1]-from[1];
    sheet(api,'b-ray',ramp(p,.43,.76),...from,Math.hypot(dx,dy)/105,1,Math.atan2(dy,dx));
   }
   if(p>=.32&&p<=.98)sheet(api,'b-fold',ramp(p,.32,.98),...b.body);
  });
 }
 function apply(as,e,p,live,fx,plan,dt,api){if(plan.mon.id!==150)return false;const s=as.S,a=as[e.from],b=as[e.to];
  const group=plan.beats?.find(g=>g.includes(e))??[e];if(group[0]===e){s.mStart=s.mClock||0;s.mClock=s.mStart+p*dt;}
  if(!alive(a))return true;
  switch(e.word){case '念力':mind(as,p,live,fx,api);break;case '三刃':blades(as,p,live,fx,api);break;
   case '主动技':active(as,a,b,p,live,fx,api,dt);break;case '精神利刃':blade(as,a,b,p,live,fx,api,dt);break;
   case '逆袭脉冲':pulse(a,b,p,live,fx,api);break;
   case '追步':{const walk=25*ramp(p,.13,.76);a.x+=walk;if(live&&p>=.13&&p<.76)a.walk=walk;break;}
   case '取样':{record(as);const src=as[s.mSample?.key];if(live&&alive(src))focus(s,src,.36*Math.sin(Math.PI*p));if(live&&alive(src))fx.push(()=>{if(p<.5)sheet(api,'helix',ramp(p,0,.5),...src.body);
     else fly(api,'helix',ramp(p,.5,1),src.body,s.body);});break;}
   case '退场':if(p>=.42){a.hidden=true;a.hp=0;}break;
   case '盾值':a.shield=e.n??38;break;case '旁观':break;default:return false;}
  return true;}
 function status(as,time,api){const s=as.S,t=time%850/850;if(!alive(s))return;
  if(!s.mRoute){const b=lock(as);if(b?.body)sheet(api,'lock',t,...b.body);if(s.mPrimed)sheet(api,'palm',t,...s.hand,.7,.7);}
  
  for(const e of foes(as)){if(!e.body)continue;if(e.shield>0)sheet(api,'shield',t,...e.body);
   if(e.mCdEnd>s.mClock)sheet(api,'cooldown',clamp((s.mClock-e.mCdStart)/(e.mCdEnd-e.mCdStart)),e.x,e.y+1);}}
 function floor(as,time,api){
  const echo=as.D,s=as.S;
  if(!echo?.mProjection||!alive(s))return;
  const age=time-echo.mBorn;
  if(age>=0&&age<650)sheet(api,'project',age/650,s.x+22,s.y+10,.80,.62);
 }
 function after(as,time,api){
  const impact=as.S.mEchoImpact;
  if(!impact)return;
  const target=as[impact.target],age=time-impact.at;
  if(target?.body&&!target.hidden&&age>=0&&age<330)
   sheet(api,'echo-impact',age/330,...target.body,.8,.8);
 }
 return {apply,layout,status,floor,after,camera};
})();
