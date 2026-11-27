// HP bars store percentages. Rest, team overheal and shields settle in actual HP units.
const snorlaxArt=(()=>{
 const native=[[-11,-23,11,8,-1,-7,9,-10,-4,-11],[-9,-30,12,3,0,-13,6,-20,-1,-22],[-7,-33,14,0,2,-16,8,-23,1,-25],[-2,-34,18,-4,7,-18,12,-24,9,-27],[2,-35,22,-5,11,-19,16,-25,13,-28],[6,-33,26,-3,15,-17,20,-23,17,-26],[10,-31,30,-1,19,-15,24,-21,21,-24],[9,-13,37,7,23,-5,23,-8,35,-5],[10,-13,38,7,24,-5,24,-8,36,-5],[9,-13,37,7,23,-5,23,-8,35,-5],[10,-13,38,7,24,-5,24,-8,36,-5],[8,-32,28,-2,17,-16,22,-22,19,-25],[3,-30,23,0,12,-14,17,-20,14,-23],[-7,-26,14,6,3,-8,10,-14,3,-6],[-11,-24,10,8,-1,-6,6,-12,-1,-4],[-11,-23,11,8,-1,-6,4,-11,8,-7],[-14,-21,14,6,0,-6,-1,-10,-12,-4],[-11,-23,11,8,0,-6,-5,-11,-9,-7],[-10,-24,11,8,0,-6,-7,-12,0,-4],[-10,-23,12,6,1,-6,-4,-15,8,-8],[-14,-21,14,5,-1,-7,-1,-14,11,-4],[-12,-23,10,6,-2,-6,3,-15,-9,-8],[-11,-24,10,8,-1,-6,6,-12,-1,-4]];if(moveAnchors[143][1].length===52)moveAnchors[143][1].push(...native);
 const clamp=x=>Math.max(0,Math.min(1,x)),ramp=(p,a,b)=>clamp((p-a)/(b-a)),mix=(a,b,u)=>a+(b-a)*u;
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),alive=a=>a&&!a.hidden&&a.hp>0;
 function sheet(api,k,t,x,y,sx=1,sy=1){if(t<0||t>1)return;const im=api.image('move-art/snorlax-'+k+'.png');if(!im.naturalWidth)return;
  const f=Math.round(t*25),cols=im.naturalWidth/120,c=api.layers;c.save();c.translate(Math.round(x),Math.round(y));c.scale(sx,sy);c.sprite(im,f%cols*120,Math.floor(f/cols)*88,120,88,-60,-48,120,88);c.restore();}
 function pose(a,f){a.frame=f;a.spriteOffsetX=-a.face*moveAnchors[a.id][1][f][4];}
 function layout(as,plan){const {S,E,B,C,A}=as;Object.assign(S,{x:113,y:107,snRoute:plan.branch});if(E)Object.assign(E,{x:plan.slot==='trait'?186:140,y:107});
  if(B)Object.assign(B,{x:203,y:88});if(C)Object.assign(C,{x:195,y:125});if(A)Object.assign(A,{x:67,y:116});for(const a of Object.values(as))a.cleanHud=true;}
 function wound(a,n){const shield=Math.min(n,a.shield||0);a.shield=(a.shield||0)-shield;a.snShield=Math.min(a.snShield||0,a.shield);
  a.hp=Math.max(0,a.hp-(n-shield)*100/(a.maxHp||100));}
 function restore(a,n){const gain=Math.min(n,(100-a.hp)*(a.maxHp||100)/100);a.hp=Math.min(100,a.hp+gain*100/(a.maxHp||100));return gain;}
 function ticking(s,now){if(!alive(s)||s.snSleepFrom===undefined)return;
  const due=Math.floor(Math.min(Math.max(0,now-s.snSleepFrom),s.snSleepEnd-s.snSleepFrom)/600);
  while((s.snTicks||0)<due){s.snTicks=(s.snTicks||0)+1;if(restore(s,6)>0)s.snHeal=s.snSleepFrom+s.snTicks*600;}}
 function resting(s){return s.snSleepFrom<=s.snClock&&s.snClock<s.snSleepEnd;}
 function projectile(a,b,k,p,live,fx,api,n){if(!alive(b))return;const type=k==='火星'?'fire':k==='冰砾'?'ice':'arrow',at=.55,guard=b.snRoute===0&&type!=='arrow';
  if(p>=at)wound(b,n*(guard?.5:1));if(!live)return;a.face=Math.sign(b.x-a.x)||a.face;a.frame=api.cel(a,p,at,true);
  fx.push(()=>{if(p>.2&&p<at){const u=ramp(p,.2,at);sheet(api,type,u,mix(a.head[0],b.body[0],u),mix(a.head[1],b.body[1],u),a.face);}
   if(p>=at&&p<.81)sheet(api,guard?type+'guard':'press',ramp(p,at,.81),...b.body,Math.sign(a.x-b.x)||1);});}
 function medic(as,a,b,n,p,live,fx,api){if(!alive(b)||n<=0)return;const at=.51;
  if(p>=at){const gain=restore(b,n);if(b===as.S&&b.snRoute===1&&[as.A,as.F].includes(a)&&a!==b){const cap=(b.maxHp||100)*.20,existing=Math.min(b.shield||0,b.snShield||0),saved=Math.min(n-gain,Math.max(0,cap-existing));
   b.shield=(b.shield||0)+saved;b.snShield=existing+saved;}}
  if(live){a.frame=api.cel(a,p,at,true);fx.push(()=>{if(p>=.22&&p<at){const u=ramp(p,.22,at);sheet(api,'heal',.25,mix(a.head[0],b.body[0],u),mix(a.head[1],b.body[1],u),.5,.5);}
   if(p>=at&&p<.78)sheet(api,'heal',ramp(p,at,.78),...b.body);});}}
 function drum(a,p,live,fx,api){if(a.hp<=50||a.snUsed)return;const hit=.46;
  if(p>=hit){a.hp-=25;a.snUsed=true;a.statStages={...(a.statStages||{}),attack:(a.statStages?.attack||0)+2};}
  if(!live)return;pose(a,p<.18?0:p<.34?40:p<hit?39:p<.57?42:p<.72?45:47);
  if(p>=.26&&p<.79)fx.push(()=>{const t=p<hit?ramp(p,.26,hit):ramp(p,hit,.79);sheet(api,'drum',t,a.body[0]+a.face*3,a.body[1]+3,a.face);});}
 function body(a,b,p,live,fx,api,sleepRoll){const range=sleepRoll?60:55;
  if(!alive(b)||dist(a,b)>range||(sleepRoll&&(b.x-a.x)*a.face<0))return;
  const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,dir=Math.sign(dx)||a.face;
  const nap=sleepRoll&&resting(a),end=nap?.58:.28,moved=Math.max(0,d-19)*ramp(p,nap?.15:0,end);a.face=dir;a.x+=moved*dx/d;a.y+=moved*dy/d;
  const at=.58;if(p>=at)wound(b,(sleepRoll?14:17)*(1+.32*(a.statStages?.attack||0)));
  if(!live)return;if(nap){pose(a,p<.60?28:29);a.twirl=ramp(p,.15,.58)*4;}
  else if(moved>0&&p<end){a.walk=moved;a.spriteOffsetX=0;}
  else if(sleepRoll)pose(a,p<.34?0:p<.43?67:p<at?68:Math.min(74,69+Math.floor(ramp(p,at,.82)*5)));
  else{const f=p<.34?52:p<.42?54:p<.50?56:p<at?58:p<.69?60:p<.78?62:p<.86?64:66;pose(a,f);a.flying=Math.max(0,Math.min(11,8-native[f-52][3]));}
  if(p>=at&&p<.82)fx.push(()=>sheet(api,'press',ramp(p,at,.82),b.x,b.y-2));}
 function apply(as,e,p,live,fx,plan,dt,api){if(plan.mon.id!==143)return false;const a=as[e.from],b=as[e.to],s=as.S,g=plan.beats?.find(v=>v.includes(e))??[e];if(g[0]===e){s.snStart=s.snClock||0;s.snClock=s.snStart+p*dt;}
  if(!alive(a))return true;ticking(s,s.snClock);
  switch(e.word){case '睡觉':{const at=.20;if(p>=at){s.snSleepFrom=s.snStart+dt*at;s.snSleepEnd=s.snSleepFrom+2400;s.snTicks=0;ticking(s,s.snClock);}if(live)pose(s,p<at?0:28);break;}
   case '治疗':medic(as,a,b,e.n??26,p,live,fx,api);break;case '火星':case '冰砾':case '箭':projectile(a,b,e.word,p,live,fx,api,e.n??16);break;
   case '腹鼓':drum(a,p,live,fx,api);break;case '梦中滚压':case '泰山压顶':body(a,b,p,live,fx,api,e.word==='梦中滚压');break;
   case '旁观':if(live&&resting(s))pose(s,28+Math.floor(s.snClock/320)%4);break;default:return false;}return true;}
 function status(as,time,api){const a=as.S;if(!alive(a)||!a.body)return;const t=time%920/920;
  if(resting(a))sheet(api,'breath',t,...a.head,a.face);if(a.snClock>=a.snHeal&&a.snClock-a.snHeal<320)sheet(api,'heal',(a.snClock-a.snHeal)/320,...a.body);
  if(a.snShield>0&&a.shield>0)sheet(api,'shell',t,...a.body);if(a.snUsed)sheet(api,'vigor',t,a.body[0],a.body[1]+4,a.face);}
 return {apply,layout,status};
})();
