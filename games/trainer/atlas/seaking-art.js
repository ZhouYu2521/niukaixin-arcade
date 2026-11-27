// A selected target fixes the swim line. Its wake and the horn's damage use the same distance clock.
const seakingArt=(()=>{
 const clamp=x=>Math.max(0,Math.min(1,x)),ramp=(p,a,b)=>clamp((p-a)/(b-a)),mix=(a,b,u)=>a+(b-a)*u,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),alive=a=>a&&!a.hidden&&a.hp>0;
 const foes=as=>['E','B','C'].map(k=>as[k]).filter(alive);
 function sheet(api,k,t,x,y,sx=1,sy=1){if(t<0||t>1)return;const im=api.image('move-art/seaking-'+k+'.png');if(!im.naturalWidth)return;
  const f=Math.round(t*25),cols=im.naturalWidth/122,c=api.layers;c.save();c.translate(Math.round(x),Math.round(y));c.scale(sx,sy);c.sprite(im,f%cols*122,Math.floor(f/cols)*86,122,86,-61,-50,122,86);c.restore();}
 function layout(as,plan){const {S,E,B,C}=as;Object.assign(S,{x:82,y:108,finRoute:plan.branch});
  if(E)Object.assign(E,{x:plan.branch===0?(plan.slot==='skill'?135:130):107,y:108});if(B)Object.assign(B,{x:plan.branch?119:211,y:plan.branch?121:109});
  if(C)Object.assign(C,{x:161,y:84});for(const a of Object.values(as))a.cleanHud=true;}
 function pose(a,f){a.frame=f;a.spriteOffsetX=-a.face*moveAnchors[a.id][1][f][4];}
 function damage(b,n){if(!alive(b))return;const block=Math.min(n,Math.max(0,b.shield||0));if(block)b.shield-=block;b.hp=Math.max(0,b.hp-n+block);}
 function build(a,d){if(a.finRoute===0&&!a.finReady){a.finDistance=(a.finDistance||0)+d;if(a.finDistance>=42)a.finReady=true;}}
 function horn(a){return [a.head[0]+3*a.face,a.head[1]-2];}
 function path(as,a,b,p,live,fx,api,rush){if(!foes(as).includes(b)||rush&&(dist(a,b)>150||b.reachable===false||b.unreachable))return;
  const ox=a.x,oy=a.y,d=dist(a,b);if(!d)return;const ux=(b.x-ox)/d,uy=(b.y-oy)/d,total=Math.max(0,d-15),u=rush?ramp(p,.12,.86)**1.32:p,len=total*u;
  a.x+=ux*len;a.y+=uy*len;a.face=Math.sign(ux)||a.face;build(a,len);
  if(live&&u<1&&len>0){a.walk=len;fx.push(()=>sheet(api,'wake',(len/21+.16)%1,a.x-5*a.face,a.y-2,a.face,rush?1:.65));}
  if(!rush)return;
  for(const t of foes(as)){const dx=t.x-ox,dy=t.y-oy,along=dx*ux+dy*uy,side=Math.abs(dx*uy-dy*ux),r=11;
   if(t!==b&&(side>r||along<0||along>total+r))continue;
   const hitD=t===b?total:Math.max(0,along-Math.sqrt(r*r-side*side));if(len<hitD||p<.12)continue;
   damage(t,16);const hit=.12+.74*(total?hitD/total:0)**(1/1.32);if(live&&p<hit+.18)fx.push(()=>sheet(api,'hit',ramp(p,hit,hit+.18),...t.body,a.face));
  }
 }
 function lower(a,b){const same=a.finPeckTarget===b.key;a.finPeckTarget=b.key;
  if(!alive(b)||b.defenseDropImmune||b.canLowerDefense===false)return;
  const current=b.finCracks||0,next=same?Math.min(2,current+1):Math.max(current,1);
  if(next>current){b.finCracks=next;b.statStages??={};b.statStages.defense=(b.statStages.defense||0)-(next-current);}
 }
 function strike(as,a,b,p,live,fx,api,kind){if(!foes(as).includes(b)||dist(a,b)>(kind==='peck'?55:60)||(b.x-a.x)*a.face<0)return;
  const at=.52,dir=Math.sign(b.x-a.x)||a.face,d=dist(a,b),u=ramp(p,0,.31),travel=Math.max(0,d-15)*u;
  if(d){a.x+=(b.x-a.x)*travel/d;a.y+=(b.y-a.y)*travel/d;}a.face=dir;
  if(kind==='horn')build(a,travel);
  const ready=kind==='horn'&&a.finReady,stage=b.finCracks||0;
  if(p>=at){damage(b,kind==='horn'?(ready?24:14):(kind==='drill'?22:10)+stage*2);
   if(kind==='peck')lower(a,b);
   if(ready){a.finReady=false;a.finDistance=0;}}
  if(!live)return;
  if(travel>0&&u<1){a.walk=travel;a.spriteOffsetX=0;}
  else if(p<.37){a.frame=0;a.spriteOffsetX=0;}
  else pose(a,p<.41?46:p<.45?48:p<at?50:p<.65?51:p<.84?54:56);
  fx.push(()=>{const pt=horn(a);
   if(kind==='drill'&&p>.18&&p<.72)sheet(api,'drill',ramp(p,.18,.72),...pt,dir);
   if(ready&&p<at)sheet(api,'horn',ramp(p,.03,at),...pt,dir);
   if(p>=at&&p<.78)sheet(api,ready||kind==='drill'?'heavy':'hit',ramp(p,at,.78),...b.body,dir);
  });
 }
 function apply(as,e,p,live,fx,plan,dt,api){if(plan.mon.id!==119)return false;const a=as[e.from],b=as[e.to],word=e.word;if(!alive(a))return true;
  if(word==='游进'||word==='攀瀑')path(as,a,b,p,live,fx,api,word==='攀瀑');
  else if(word==='角顶'||word==='啄'||word==='钻角')strike(as,a,b,p,live,fx,api,word==='角顶'?'horn':word==='啄'?'peck':'drill');
  else if(word==='撤离'){const ox=a.x;a.x=mix(ox,180,p);a.face=1;if(live)a.walk=a.x-ox;}
  else if(word!=='旁观')return false;return true;
 }
 function status(as,time,api){const a=as.S,t=time%690/690;if(alive(a)&&a.finReady&&a.body)sheet(api,'horn',t,...horn(a),a.face);
  for(const b of foes(as))if(b.finCracks&&b.body)sheet(api,b.finCracks>=2?'split':'crack',t,b.body[0],b.body[1]+1,b.face);}
 return {apply,layout,status};
})();
