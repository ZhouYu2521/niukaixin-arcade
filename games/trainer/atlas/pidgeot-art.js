// Roles and positions belong to the encounter. PMD poses play independently of the pre-rendered effect sheets.
const pidgeotArt=(()=>{
 const clamp=x=>Math.max(0,Math.min(1,x));
 const ramp=(p,a,b)=>clamp((p-a)/(b-a));
 const ease=t=>t*t*(3-2*t);
 const mix=(a,b,p)=>a+(b-a)*p;
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const foes=actors=>['E','B','C'].map(k=>actors[k]).filter(a=>a&&a.hp>0);
 function sheet(api,name,t,x,y,sx=1,sy=1){
  if(t<0||t>1)return;
  const im=api.image('move-art/pidgeot-'+name+'.png');if(!im.naturalWidth)return;
  const layers=api.layers,w=118,h=96,cols=Math.round(im.naturalWidth/w),f=Math.round(t*25);
  layers.save();layers.translate(Math.round(x),Math.round(y));layers.scale(sx,sy);
  layers.sprite(im,f%cols*w,Math.floor(f/cols)*h,w,h,-58,-51,w,h);layers.restore();
 }
 function layout(actors,plan){
  const {S}=actors;
  if(plan.branch===0){
   if(plan.slot==='skill'){
    Object.assign(S,{x:61,y:110});Object.assign(actors.B,{id:7,x:214,y:103,pidgeotRanged:true});
    actors.E={...actors.B,key:'E',id:4,x:147,y:95};
    actors.C={...actors.B,key:'C',id:27,x:234,y:126,pidgeotRanged:false};
   }else{
    Object.assign(S,{x:125,y:109});Object.assign(actors.E,{id:7,x:148,y:91,pidgeotRanged:true});
    actors.B={...actors.E,key:'B',id:7,x:181,y:104};
    actors.C={...actors.E,key:'C',id:27,x:181,y:126,pidgeotRanged:false};
    if(actors.A)Object.assign(actors.A,{x:52,y:105});
   }
  }else{
   S.pidgeotBarrier=true;
   if(plan.slot==='trait'){
    Object.assign(S,{x:147,y:107,face:1});Object.assign(actors.E,{id:7,x:217,y:103});
    Object.assign(actors.B,{id:7,x:116,y:82,face:1});
   }else if(plan.slot==='skill'){
    Object.assign(S,{x:115,y:107});Object.assign(actors.A,{x:72,y:110});
    Object.assign(actors.E,{x:232,y:111});
    actors.B={...actors.E,id:27,key:'B',x:198,y:83};
   }
  }
  for(const a of Object.values(actors))a.cleanHud=true;
 }
 function target(actors,limit){
  const a=actors.S,valid=foes(actors).filter(b=>dist(a,b)<=limit);
  return valid.filter(b=>b.pidgeotRanged).sort((b,c)=>dist(a,c)-dist(a,b))[0]??valid[0];
 }
 function pose(a,f){a.frame=f;a.spriteOffsetX=-a.face*moveAnchors[a.id][1][f][4];}
 function contact(dir,b){return [dir>0?b.bounds[0]+2:b.bounds[2]-2,b.body[1]];}
 function wing(a){return [a.body[0]+3*a.face,a.body[1]-3];}
 function impact(b,p,at,damage,live){
  if(p<at)return;b.hp=Math.max(0,b.hp-damage);
  if(live&&p<at+.13)b.hit=ramp(p,at,at+.13);
 }
 function lock(a,b,p,fx,api){
  if(!b)return;
  fx.push(()=>{sheet(api,'focus',p,...a.head);sheet(api,'mark',p,b.body[0],b.body[1]-2);});
 }
 function wingStrike(a,b,p,live,fx,api,dive){
  if(!b)return;
  const dir=Math.sign(b.x-a.x)||1,at=dive?.74:.63;
  const approach=ease(ramp(p,dive?.06:.05,dive?.64:.52));
  const dest=b.x+dir*(dive?20:-19);
  a.x=mix(a.x,dest,approach);a.y=mix(a.y,b.y,approach);
  a.face=dive&&p>.64?-dir:dir;
  if(dive)a.flying=39*(1-ramp(p,.20,at)**2);
  impact(b,p,at,dive?20:14,live);
  if(!live)return;
  pose(a,p<.18?25:p<.43?26:p<.58?37:p<at?38:p<at+.09?39:p<.87?40:42);
  const attackDir=dive?-dir:dir;
  fx.push(()=>{
   if(p<.28&&!dive){
    const sight=ramp(p,0,.28);sheet(api,'focus',sight,...a.head);sheet(api,'mark',sight,b.body[0],b.body[1]-2);
   }
   if(dive&&p>.10&&p<.62)sheet(api,'wake',ramp(p,.10,.62),...a.body,dir);
   if(p>at-.12&&p<at+.16)sheet(api,'edge',ramp(p,at-.12,at+.16),...wing(a),attackDir);
   if(p>=at&&p<at+.21)sheet(api,dive?'crash':'hit',ramp(p,at,at+.21),...contact(attackDir,b),attackDir);
  });
 }
 function missile(a,b,p,live,fx,api,barrier){
  const dir=Math.sign(b.x-a.x)||1,front=barrier&&(a.x-b.x)*b.face>0,at=.62;
  const damage=barrier?(front?8:16):10;
  impact(b,p,at,damage,live);
  if(!live)return;
  a.face=dir;a.frame=api.cel(a,p,.24,false);
  fx.push(()=>{
   const [sx,sy]=a.head,[tx,ty]=contact(dir,b),u=ramp(p,.24,at);
   if(p>=.24&&p<at)sheet(api,'shot',u,mix(sx,tx,u),mix(sy,ty,u),dir);
   if(p>.19&&p<.34)sheet(api,'hit',ramp(p,.19,.34),sx,sy,dir*.5,.5);
   if(p>=at&&p<at+.28)sheet(api,front?'guard':'hit',ramp(p,at,at+.28),tx,ty,front?-dir:dir);
  });
 }
 function airBlade(a,b,p,live,fx,api){
  if(!b||dist(a,b)>155)return;
  const at=.63,dir=Math.sign(b.x-a.x)||a.face;
  impact(b,p,at,14,live);if(!live)return;
  a.face=dir;pose(a,p<.14?36:p<.24?38:p<.31?39:p<.5?40:42);
  fx.push(()=>{
   const [sx,sy]=wing(a),[tx,ty]=contact(dir,b),u=ramp(p,.27,at);
   if(p>.18&&p<.35)sheet(api,'edge',ramp(p,.18,.35),sx,sy,dir*.58,.58);
   if(p>=.27&&p<at)sheet(api,'blade',u,mix(sx,tx,u),mix(sy,ty,u),dir*.78,.8);
   if(p>=at&&p<at+.22)sheet(api,'hit',ramp(p,at,at+.22),tx,ty,dir);
  });
 }
 function wall(actors,p,live,fx,api){
  const a=actors.S,ally=actors.A;
  if(!ally)return;
  const b=foes(actors).filter(b=>b.pidgeotApproaching&&dist(a,b)<=120).sort((b,c)=>dist(b,ally)-dist(c,ally))[0];
  if(!b)return;
  const start={x:b.x,y:b.y},distance=dist(ally,b)||1;
  const dx=(b.x-ally.x)/distance,dy=(b.y-ally.y)/distance,at=.45;
  const u=ease(ramp(p,at,.86));
  b.x+=dx*69*u;b.y+=dy*69*u;
  if(!live)return;
  const dir=Math.sign(start.x-a.x)||a.face;a.face=dir;
  pose(a,p<.12?24:p<.26?25:p<.35?26:p<.55?38:42);
  fx.push(()=>{
   const [sx,sy]=wing(a),[tx,ty]=[start.x-5*dir,start.y-9],transit=ease(ramp(p,.18,at));
   if(p>.16&&p<.90)sheet(api,'wall',ramp(p,.16,.90),mix(sx,tx,transit)+dx*69*u,mix(sy,ty,transit)+dy*69*u,dir,1);
   if(p>=at&&p<.61)sheet(api,'hit',ramp(p,at,.61),...contact(dir,b),dir);
  });
 }
 function apply(actors,event,p,live,fx,plan,beatMs,api){
  if(plan.mon.id!==18)return false;
  const {from,to,word}=event,a=actors[from],b=actors[to];
  if(word==='箭'){missile(a,b,p,live,fx,api,b===actors.S);return true;}
  if(word==='@远程'){a.pidgeotRanged=true;return true;}
  if(word==='锁定'){
   const chosen=target(actors,60);
   if(chosen&&live){a.face=Math.sign(chosen.x-a.x)||1;lock(a,chosen,p,fx,api);}
   return true;
  }
  if(word==='俯冲'||word==='翼斩'||word==='穿阵俯冲'){
   const dive=word==='穿阵俯冲';
   wingStrike(a,target(actors,dive?180:60),p,live,fx,api,dive);return true;
  }
  if(word==='升空'){
   a.flying=39*ease(ramp(p,.05,.85));
   if(live){pose(a,p<.16?24:p<.35?25:p<.69?26:27);const chosen=target(actors,180);lock(a,chosen,ramp(p,.29,.94),fx,api);}
   return true;
  }
  if(word==='风刃'){airBlade(a,b,p,live,fx,api);return true;}
  if(word==='侧近'){
   const old=a.x;a.x=mix(old,actors.S.x-70,p);a.y=mix(a.y,actors.S.y+6,p);
   if(live){a.face=Math.sign(a.x-old)||1;a.walk=Math.abs(a.x-old);}return true;
  }
  if(word==='守后')return true;
  if(word==='趋友'){
   const old=a.x;a.x=mix(old,actors.A.x+73,p);a.y=mix(a.y,actors.A.y,p);a.face=-1;a.pidgeotApproaching=true;
   if(live)a.walk=Math.abs(old-a.x);return true;
  }
  if(word==='风墙吹飞'){wall(actors,p,live,fx,api);return true;}
  return false;
 }
 function status(actors,time,api){
  const a=actors.S;
  if(a.pidgeotBarrier&&a.body)sheet(api,'veil',(time%850)/850,...wing(a),a.face);
 }
 return {apply,layout,status};
})();
