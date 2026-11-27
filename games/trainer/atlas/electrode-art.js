// Rolling distance, one-shot charge, impact range and the on-defeat burst are resolved from arena state.
const electrodeArt=(()=>{
 const alive=a=>a&&!a.hidden&&a.hp>0,clamp=x=>Math.max(0,Math.min(1,x)),ramp=(p,a,b)=>clamp((p-a)/(b-a)),mix=(a,b,u)=>a+(b-a)*u,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const foes=as=>['E','B','C'].map(k=>as[k]).filter(alive);
 function sheet(api,k,t,x,y,sx=1,sy=1,slope=0){if(t<0||t>1)return;const im=api.image('move-art/electrode-'+k+'.png');if(!im.naturalWidth)return;
  const f=Math.round(t*25),cols=im.naturalWidth/188,c=api.layers;c.save();c.translate(Math.round(x),Math.round(y));c.transform(sx,slope,0,sy,0,0);c.sprite(im,f%cols*188,Math.floor(f/cols)*132,188,132,-64,-70,188,132);c.restore();}
 function layout(as,plan){const {S,E,B,C}=as;Object.assign(S,{x:80,y:106,voltRoute:plan.branch});
  if(E)Object.assign(E,{x:plan.branch===0?(plan.slot==='skill'?123:124):plan.slot==='basic'?180:100,y:106});
  if(B)Object.assign(B,{x:plan.branch===0?(plan.slot==='skill'?212:195):plan.slot==='basic'?150:132,y:113});
  if(C)Object.assign(C,{x:plan.branch===0?251:170,y:91});for(const a of Object.values(as))a.cleanHud=true;}
 function pose(a,f){a.frame=f;a.spriteOffsetX=-a.face*moveAnchors[a.id][1][f][4];}
 function damage(b,n){if(!alive(b))return;const block=Math.min(n,Math.max(0,b.shield||0));if(block)b.shield-=block;b.hp=Math.max(0,b.hp-n+block);}
 function move(a,b,u){const ox=a.x,oy=a.y,d=dist(a,b);if(!d)return 0;const len=Math.max(0,d-15)*u;a.x+=len*(b.x-ox)/d;a.y+=len*(b.y-oy)/d;a.face=Math.sign(b.x-ox)||a.face;
  if(!a.voltCharged){a.voltDistance=(a.voltDistance||0)+len;if(a.voltDistance>=40)a.voltCharged=true;}return len;}
 function motion(as,a,b,p,live,fx,api,rush){
  if(rush)b=foes(as).filter(e=>e.reachable!==false&&!e.unreachable&&dist(a,e)<=150).sort((u,v)=>dist(a,v)-dist(a,u))[0];
  if(!foes(as).includes(b)||a.voltLiftEnd>a.voltStart)return;const u=rush?ramp(p,.09,.82)**1.32:clamp(p);
  const len=move(a,b,u);if(!live)return;
  if(len&&u<1){a.walk=len;fx.push(()=>sheet(api,'trail',(.25+len/14)%1,a.x-6*a.face,a.y-2,a.face));}
 }
 function hitArc(api,t,start,end){const [x,y]=start;sheet(api,'arc',t,x,y,(end[0]-x)/108,1,(end[1]-y)/108);}
 function shell(as,a,b,p,live,fx,api){
  if(!foes(as).includes(b)||dist(a,b)>50)return;const at=.52,dir=Math.sign(b.x-a.x)||a.face;a.face=dir;
  const approach=ramp(p,0,.31),len=move(a,b,approach);const charged=a.voltCharged,area=charged?foes(as).filter(e=>dist(a,e)<=60):[];
  if(p>=at){damage(b,14);for(const t of area)damage(t,8);if(charged){a.voltCharged=false;a.voltDistance=0;}}
  if(!live)return;
  if(len>0&&approach<1){a.walk=len;a.spriteOffsetX=0;}
  else if(p<.37){a.frame=0;a.spriteOffsetX=0;}
  else pose(a,p<.42?46:p<.47?48:p<.60?51:p<.81?54:55);
  fx.push(()=>{
   if(len&&p<at+.07)sheet(api,'trail',ramp(p,.15,at+.07),a.x-dir*6,a.y-2,dir);
   if(p>=at&&p<.76)sheet(api,'impact',ramp(p,at,.76),...b.body,dir);
   if(charged&&p>=at&&p<.82)for(const t of area){const u=ramp(p,at,.82);hitArc(api,.51+.40*u,a.body,t.body);sheet(api,'impact',u,...t.body,dir*.8,.8);}
  });
 }
 function bolt(as,p,live,fx,api){const a=as.S,b=foes(as).filter(e=>dist(a,e)<=120).sort((u,v)=>dist(a,u)-dist(a,v))[0];if(!b)return;
  const at=.52,dir=Math.sign(b.x-a.x)||1;a.face=dir;if(p>=at)damage(b,14);
  if(!live)return;pose(a,p<.12?36:p<.32?39:p<.62?41:44);
  fx.push(()=>{if(p<.30)sheet(api,'charge',ramp(p,0,.30),...a.body,dir);hitArc(api,p,a.head,b.body);
   if(p>=at&&p<.75)sheet(api,'impact',ramp(p,at,.75),...b.body,dir);});
 }
 function faint(as,b,t){if(b.voltRoute!==1||b.voltFaint)return;
  b.voltFaint={x:b.x,y:b.y,time:t,hit:foes(as).filter(e=>dist(b,e)<=60)};for(const e of b.voltFaint.hit)damage(e,18);}
 function incoming(as,a,b,p,live,fx,api,dt,melee,n){
  if(!alive(b)||dist(a,b)>(melee?36:150))return;const s=as.S,at=.50,when=s.voltStart+at*dt,up=b.voltLiftFrom<=when&&when<b.voltLiftEnd,dmg=n??16;
  if(p>=at){damage(b,up&&melee?dmg*.5:dmg);if(b.hp<=0)faint(as,b,when);}
  if(!live)return;a.face=Math.sign(b.x-a.x)||a.face;a.frame=api.cel(a,p,at,false);
  fx.push(()=>{const end=b.body||[b.x,b.y-8];if(!melee)hitArc(api,p,a.head,end);
   if(p>=at&&p<.74){sheet(api,'impact',ramp(p,at,.74),...end,a.face);if(up&&melee)sheet(api,'ward',ramp(p,at,.74),end[0],end[1]+3);}});
 }
 function apply(as,e,p,live,fx,plan,dt,api){
  if(plan.mon.id!==101)return false;const {from,to,word,n}=e,a=as[from],b=as[to],s=as.S,g=plan.beats?.find(x=>x.includes(e))??[e];if(g[0]===e){s.voltStart=s.voltClock||0;s.voltClock=s.voltStart+p*dt;}
  if(alive(a)){
   if(word==='=')a.hp=n;
   else if(word==='接敌'||word==='滚冲')motion(as,a,b,p,live,fx,api,word==='滚冲');
   else if(word==='撤步'){const ox=a.x;a.x=mix(ox,179,p);a.face=Math.sign(179-ox)||a.face;if(live)a.walk=Math.abs(a.x-ox);}
   else if(word==='电壳')shell(as,a,b,p,live,fx,api);
   else if(word==='弧火')bolt(as,p,live,fx,api);
   else if(word==='升空'){if(p>=.26){a.voltLiftFrom=s.voltStart+.26*dt;a.voltLiftEnd=a.voltLiftFrom+2300;}if(live)pose(a,p<.19?36:p<.42?38:41);}
   else if(word==='重拳'||word==='猛击'||word==='远射')incoming(as,a,b,p,live,fx,api,dt,word!=='远射',n);
   else if(word!=='旁观')return false;
  }
  const t=s.voltClock;if(alive(s)&&s.voltLiftFrom<=t&&t<s.voltLiftEnd)s.flying=13*Math.min(1,(t-s.voltLiftFrom)/160,(s.voltLiftEnd-t)/160);
  else s.flying=0;
  if(s.voltFaint){const age=t-s.voltFaint.time;if(age<180)s.frame=16+Math.min(3,Math.floor(age/50));else s.hidden=true;}
  return true;
 }
 function floor(as,time,api){const a=as.S,t=time%730/730;if(a.flying>0)sheet(api,'lift',t,a.x,a.y);}
 function status(as,time,api){const a=as.S,t=time%620/620;
  if(alive(a)&&a.body&&a.voltCharged)sheet(api,'charge',t,...a.body);
  const death=a.voltFaint;if(death){const age=a.voltClock-death.time;if(age>=0&&age<450){
   sheet(api,'blast',age/450,death.x,death.y-8);
   for(const b of death.hit)if(b.body&&age<195){hitArc(api,.52+.37*age/195,[death.x,death.y-8],b.body);sheet(api,'impact',age/195,...b.body);}
  }}
 }
 return {apply,layout,floor,status};
})();
