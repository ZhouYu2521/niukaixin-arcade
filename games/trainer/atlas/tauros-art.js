// Charge stride uses traveled distance, then plants the feet before the horn connects.
const taurosArt=(()=>{
 const native=[[-15,-17,10,7,-4,-7,7,0,5,1],[-21,-25,10,6,-5,-10,4,-19,2,-5],[-20,-24,9,6,-5,-8,2,-17,7,-6],[-22,-25,9,6,-6,-10,3,-19,1,-5],[-20,-24,9,6,-5,-8,2,-17,7,-6],[-14,-24,15,6,1,-8,8,-17,13,-6],[-1,-19,26,6,14,-8,23,-2,21,-1],[3,-17,28,7,14,-7,25,0,23,1],[3,-16,28,8,14,-6,25,1,23,2],[3,-17,28,7,14,-7,25,0,23,1],[3,-16,28,8,14,-6,25,1,23,2],[-5,-17,20,7,6,-7,17,0,15,1],[-11,-17,14,7,0,-7,11,0,9,1],[-15,-19,15,8,0,-7,10,3,13,0],[-9,-24,21,6,3,-11,11,1,19,-2],[1,-24,20,4,10,-14,10,-2,4,1],[0,-22,30,8,17,-9,9,3,1,0],[3,-18,33,9,17,-6,7,4,4,1],[2,-11,32,12,16,-2,7,1,14,-1],[1,-8,22,14,11,-1,11,1,19,7],[-11,-11,19,12,4,-2,13,1,6,-1],[-15,-19,15,8,0,-7,10,3,13,0]];if(moveAnchors[128][1].length===67)moveAnchors[128][1].push(...native);
 const clamp=x=>Math.max(0,Math.min(1,x)),ramp=(p,a,b)=>clamp((p-a)/(b-a)),mix=(a,b,u)=>a+(b-a)*u,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),alive=a=>a&&!a.hidden&&a.hp>0;
 const foes=as=>['E','B','C'].map(k=>as[k]).filter(alive);
 function sheet(api,k,t,x,y,sx=1,sy=1,slope=0){if(t<0||t>1)return;const im=api.image('move-art/tauros-'+k+'.png');if(!im.naturalWidth)return;
  const f=Math.round(t*25),cols=im.naturalWidth/176,c=api.layers;c.save();c.translate(Math.round(x),Math.round(y));c.transform(sx,slope,0,sy,0,0);c.sprite(im,f%cols*176,Math.floor(f/cols)*108,176,108,-58,-62,176,108);c.restore();}
 function layout(as,plan){const {S,E,B,C}=as;Object.assign(S,{x:82,y:107,bullRoute:plan.branch});
  if(E)Object.assign(E,{x:plan.branch===0&&plan.slot==='trait'?99:plan.slot==='skill'&&!plan.branch?136:116,y:107});
  if(B)Object.assign(B,{x:plan.slot==='skill'?208:105,y:plan.slot==='skill'?108:119});if(C)Object.assign(C,{x:159,y:82});
  for(const a of Object.values(as))a.cleanHud=true;}
 function pose(a,f){a.frame=f;a.spriteOffsetX=-a.face*moveAnchors[a.id][1][f][4];}
 function wound(b,n){if(!alive(b))return;const block=Math.min(n,Math.max(0,b.shield||0));if(block)b.shield-=block;b.hp=Math.max(0,b.hp-n+block);}
 function approach(a,b,p,end,gap=17){const d=dist(a,b)||1,step=Math.max(0,d-gap)*ramp(p,0,end),dx=b.x-a.x,dy=b.y-a.y;a.face=Math.sign(dx)||a.face;a.x+=dx/d*step;a.y+=dy/d*step;return step;}
 function locomote(a,len){a.walk=len;a.spriteOffsetX=0;}
 function horns(a,b,p,live,fx,api){if(!alive(b)||dist(a,b)>60)return;const dir=Math.sign(b.x-a.x)||a.face,at=.49,extra=a.bullRage,travel=approach(a,b,p,.26);
  if(p>=at){wound(b,14);if(extra)a.bullRage=false;}if(extra&&p>=.72&&alive(b))wound(b,9);
  if(!live)return;
  if(travel&&p<.26)locomote(a,travel);else if(p<.33)pose(a,0);
  else pose(a,p<.39?48:p<.46?50:p<.61?52:extra&&p<.69?49:extra&&p<.79?52:57);
  fx.push(()=>{for(const h of extra?[at,.72]:[at]){const [tx,ty]=b.body;
   if(p>h-.13&&p<h+.08)sheet(api,'horns',ramp(p,h-.13,h+.08),a.head[0],a.head[1]-1,dir);
   if(p>=h&&p<h+.16)sheet(api,'hit',ramp(p,h,h+.16),tx,ty,dir);}});
 }
 function charge(as,b,p,live,fx,api){
  const a=as.S;if(!foes(as).includes(b)||dist(a,b)>150||b.reachable===false)return;
  const ox=a.x,oy=a.y,d=dist(a,b)||1,ux=(b.x-ox)/d,uy=(b.y-oy)/d,total=Math.max(0,d-17);
  const u=ramp(p,.08,.74)**1.23,len=total*u;a.x+=ux*len;a.y+=uy*len;a.face=Math.sign(ux)||a.face;
  if(live){if(u>0&&u<1){locomote(a,len);fx.push(()=>sheet(api,'dust',(len/18+.1)%1,a.x-6*a.face,a.y,a.face));}
   else pose(a,p<.08?37:p<.79?0:p<.82?49:p<.89?52:58);}
  for(const t of foes(as)){let hit;
   if(t===b)hit=.82;
   else{const dx=t.x-ox,dy=t.y-oy,along=dx*ux+dy*uy,side=Math.abs(dx*uy-dy*ux),r=10;
    if(!total||side>r||along<0||along>total+r)continue;
    const first=Math.max(0,along-Math.sqrt(r*r-side*side));if(first>total)continue;hit=.08+.66*(first/total)**(1/1.23);}
   if(p<hit)continue;wound(t,16);if(live&&p<hit+.18)fx.push(()=>sheet(api,'hit',ramp(p,hit,hit+.18),...t.body,a.face));
  }
 }
 function gain(a){a.bullHits=(a.bullHits||0)+1;if(a.bullHits%3)return;
  if((a.bullRank||0)>=2)return;
  a.bullRank=(a.bullRank||0)+1;a.statStages??={};a.statStages.attack=(a.statStages.attack||0)+1;}
 function tails(a,b,p,live,fx,api){if(!alive(b)||dist(a,b)>60)return;const dir=Math.sign(b.x-a.x)||a.face,trip=[.36,.55,.75],travel=approach(a,b,p,.17,18);
  if(live){if(travel&&p<.17)locomote(a,travel);else if(p<.22)pose(a,0);else{a.face=p<.91?-dir:dir;
   const beat=trip.find(h=>p<h+.08);pose(a,p>.90?87:beat===undefined?86:p<beat-.10?81:p<beat?83:85);}}
  for(const [i,h] of trip.entries()){if(!alive(b))break;
   if(p>=h){wound(b,Math.max(1,5+2*(a.statStages?.attack||0)));gain(a);}
   if(live&&p>h-.12&&p<h+.12)fx.push(()=>{
    const x=a.body[0]+dir*5,y=a.body[1]+i-2,tx=b.bounds[dir>0?0:2]+dir*2,ty=b.body[1]-3+i*2;
    sheet(api,['tail','middle','high'][i],ramp(p,h-.12,h+.12),x,y,(tx-x)/74,1,(ty-y)/74);
    if(p>=h)sheet(api,'hit',ramp(p,h,h+.12),tx,ty,dir*.72,.72);});
  }
 }
 function stomp(a,b,p,live,fx,api,dt){if(!alive(b)||dist(a,b)>55)return;const at=.52,dir=Math.sign(b.x-a.x)||a.face,travel=approach(a,b,p,.27);
  if(p>=at){wound(b,Math.max(1,17+2*(a.statStages?.attack||0)));if(!b.slowImmune&&b.canSlow!==false){b.bullSlowFrom=a.bullStart+dt*at;b.bullSlowEnd=b.bullSlowFrom+1400;}}
  if(live){if(travel&&p<.27)locomote(a,travel);else pose(a,p<.34?0:p<.42?67:p<at?68:p<.65?69:p<.74?72:p<.83?75:79);
   if(p>=at&&p<.84)fx.push(()=>sheet(api,'stomp',ramp(p,at,.84),b.x,b.y-1,dir));}
 }
 function hurt(as,a,b,p,live,fx,api){if(!alive(b)||dist(a,b)>40)return;const hit=.49;a.face=Math.sign(b.x-a.x)||a.face;
  if(p>=hit){wound(b,5);if(b===as.S&&b.bullRoute===0&&foes(as).includes(a)){b.bullCombo=b.bullSource===a.key?(b.bullCombo||0)+1:1;b.bullSource=a.key;
    if(b.bullCombo===2){b.bullRage=true;b.bullCombo=0;}}}
  if(live){a.frame=api.cel(a,p,hit,false);if(p>=hit&&p<.73)fx.push(()=>sheet(api,'hit',ramp(p,hit,.73),...b.body,a.face*.7,.7));}
 }
 function apply(as,e,p,live,fx,plan,dt,api){if(plan.mon.id!==128)return false;const a=as[e.from],b=as[e.to],s=as.S,g=plan.beats?.find(group=>group.includes(e))??[e];
  if(g[0]===e){s.bullStart=s.bullClock||0;s.bullClock=s.bullStart+p*dt;}if(!alive(a))return true;
  const word=e.word;if(word==='角顶')horns(a,b,p,live,fx,api);else if(word==='冲阵')charge(as,b,p,live,fx,api);
  else if(word==='三尾')tails(a,b,p,live,fx,api);else if(word==='践踏')stomp(a,b,p,live,fx,api,dt);
  else if(word==='抓')hurt(as,a,b,p,live,fx,api);
  else if(word==='前进'){const now=dt*p,slow=Math.max(0,Math.min(s.bullClock,a.bullSlowEnd??0)-Math.max(s.bullStart,a.bullSlowFrom??Infinity)),len=(now-.52*slow)*.028;
   a.x+=len;a.face=1;a.bullStride=(a.bullStride||0)+len;if(live&&len>0)locomote(a,a.bullStride);}
  else if(word!=='旁观')return false;return true;
 }
 function status(as,time,api){const a=as.S,t=time%710/710;if(alive(a)&&a.body){
  if(a.bullRage)sheet(api,'rage',t,...a.head,a.face);if(a.bullRank)sheet(api,a.bullRank===1?'one':'two',t,a.body[0],a.body[1]+2,a.face);}
  for(const b of foes(as))if(b.body&&b.bullSlowFrom<=a.bullClock&&a.bullClock<b.bullSlowEnd)sheet(api,'slow',t,b.x,b.y-2);}
 return {apply,layout,status};
})();
