// An incoming confusion attempt resolves independently of Slowbro's action.
// Water resonance starts at the primary victim; both strikes share its cast.
const slowbroArt=(()=>{
  const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
  const phase=(p,a,b)=>clamp((p-a)/(b-a));
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const foes=actors=>['E','B','C'].map(k=>actors[k]).filter(alive);
  function sheet(api,name,t,x,y,angle=0){
    const im=api.image('move-art/slowbro-'+name+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*clamp(t)),c=api.layers;c.save();c.translate(Math.round(x),Math.round(y));c.rotate(angle);
    c.sprite(im,f%5*88,Math.floor(f/5)*64,88,64,-44,-36,88,64);c.restore();
  }
  function layout(actors,plan){
    const {S,E,A,F,B,C}=actors;for(const a of Object.values(actors)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:105,y:107,face:1,tempo:!plan.branch,resonance:!!plan.branch,focus:'E'});
    if(E)Object.assign(E,{x:150,y:107});if(A)Object.assign(A,{x:124,y:121});if(B)Object.assign(B,{x:200,y:121});
    if(C)Object.assign(C,{x:242,y:101});
    if(!plan.branch&&plan.slot==='trait'){Object.assign(E,{id:41,x:139,y:106});Object.assign(A,{x:110,y:124});}
    if(!plan.branch&&plan.slot==='skill')S.hp=38;
    if(plan.branch&&plan.slot!=='skill'){S.x=77;Object.assign(E,{x:167,y:105});if(B)Object.assign(B,{x:187,y:122});}
    if(plan.branch&&plan.slot==='skill'){S.x=70;Object.assign(A,{x:180,y:118,hp:32});Object.assign(F,{x:114,y:98,hp:63});}
  }
  function status(actors,time,api){
    const s=actors.S,q=time%800/800;
    if(s.tempo)sheet(api,'calm',q,s.head[0]-2*s.face,s.head[1]-3);
    if(s.resonance)sheet(api,'shell',q,s.tail[0]+2*s.face,s.tail[1]-3);
    for(const a of Object.values(actors))if(alive(a)&&a.confusedUntil>s.now)sheet(api,'mind',q,a.body[0],a.bounds[1]-4);
  }
  function travel(api,name,q,from,to,arc=0){
    const dx=to[0]-from[0],dy=to[1]-from[1];
    sheet(api,name,q,from[0]+dx*q,from[1]+dy*q-arc*Math.sin(q*Math.PI),Math.atan2(dy,dx));
  }
  function damage(b,n){b.hp=Math.max(0,b.hp-n);}
  function confuse(a,b,p,dt,live,fx,s,api){
    if(!alive(a)||!alive(b))return;
    const hit=.53,immune=b.tempo||b.confusionImmune||b.canConfuse===false;
    if(p>=hit&&!immune)b.confusedUntil=s.start+hit*dt+1450;
    if(live){a.face=Math.sign(b.x-a.x)||1;a.frame=p<.15?0:p<.38?8:0;
      if(p>=.21&&p<hit)fx.push(()=>travel(api,'mind',phase(p,.21,hit),a.head,b.head));
      if(immune&&p>=hit&&p<.87)fx.push(()=>sheet(api,'shatter',phase(p,hit,.87),...b.head));}
  }
  function headbutt(a,b,p,dt,live,fx,api){
    if(!alive(b))return;
    const dir=Math.sign(b.x-a.x)||a.face,dx=b.x-a.x-25*dir,dy=b.y-a.y;
    const gap=Math.hypot(dx,dy),walk=Math.min(gap,dt*p*.051);a.face=dir;
    if(gap){a.x+=dx/gap*walk;a.y+=dy/gap*walk;}
    const age=dt*p-gap/.051;if(age<0){if(live)a.walk=walk;return;}
    const q=clamp(age/650),hit=.44;if(q>=hit)damage(b,17);
    if(live){a.frame=q<.13?47:q<.29?48:q<.40?49:q<.52?51:q<.72?52:0;
      if(q>=hit&&q<.77)fx.push(()=>sheet(api,'headhit',phase(q,hit,.77),dir>0?b.bounds[0]+1:b.bounds[2]-1,b.body[1]));}
  }
  function rest(s,p,live,fx,api){
    if(!alive(s))return;
    if(p>=.62)s.hp=Math.min(100,s.hp+50);
    if(live){s.frame=p<.17?0:p<.30?29:p<.66?30:p<.79?28:0;
      if(p>=.58&&p<.98)fx.push(()=>sheet(api,'rest',phase(p,.58,.98),...s.body));}
  }
  function wave(actors,p,live,fx,api){
    const s=actors.S,b=actors[s.focus];if(!alive(b)||dist(s,b)>150)return;
    const other=foes(actors).filter(c=>c!==b&&dist(c,b)<=35).sort((a,c)=>dist(a,b)-dist(c,b))[0];
    const launch=.22,hit=launch+.44*dist(s,b)/150,end=other?hit+.08+.15*dist(b,other)/35:hit;
    if(p>=hit)damage(b,16);if(other&&p>=end)damage(other,9);
    if(!live)return;s.face=Math.sign(b.x-s.x)||1;s.frame=p<.12?0:p<.22?36:p<.43?39:p<.62?38:0;
    if(p>=launch&&p<hit)fx.push(()=>travel(api,'water',phase(p,launch,hit),s.hand,b.body,2));
    if(p>=hit&&p<hit+.20)fx.push(()=>sheet(api,'waterhit',phase(p,hit,hit+.20),...b.body));
    if(other&&p>=hit&&p<end)fx.push(()=>travel(api,'echo',phase(p,hit,end),b.body,other.body));
    if(other&&p>=end&&p<end+.20)fx.push(()=>sheet(api,'waterhit',phase(p,end,end+.20),...other.body));
  }
  function heal(actors,p,live,fx,api){
    const s=actors.S,b=['A','F'].map(k=>actors[k]).filter(a=>alive(a)&&a.hp<100&&dist(s,a)<=140).sort((a,c)=>a.hp-c.hp||dist(s,a)-dist(s,c))[0];
    if(!b)return;
    const launch=.23,hit=launch+.49*dist(s,b)/140;
    if(p>=hit)b.hp=Math.min(100,b.hp+26);
    if(live){s.face=Math.sign(b.x-s.x)||1;s.frame=p<.12?0:p<.24?36:p<.45?39:0;
      if(p>=launch&&p<hit)fx.push(()=>travel(api,'gift',phase(p,launch,hit),s.hand,b.body,5));
      if(p>=hit&&p<hit+.33)fx.push(()=>sheet(api,'healed',phase(p,hit,hit+.33),...b.body));}
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    if(plan.mon.id!==80)return false;const s=actors.S,a=actors[event.from],b=actors[event.to];
    const group=plan.beats?.find(g=>g.includes(event))||[event];if(group[0]===event){s.start=s.now||0;s.now=s.start+dt*p;}
    switch(event.word){
      case '扰乱波':confuse(a,b,p,dt,live,fx,s,api);return true;
      case '念头槌':headbutt(s,actors[s.focus],p,dt,live,fx,api);return true;
      case '安心休息':rest(s,p,live,fx,api);return true;
      case '鸣动水波':wave(actors,p,live,fx,api);return true;
      case '送出治疗':heal(actors,p,live,fx,api);return true;
      case '离开波及':case '移出疗程':{const delta=event.word==='离开波及'?46:50;a.x+=delta*p;
        if(live){a.face=1;a.walk=delta*p;}return true;}
      case '观察':return true;
    }
    return false;
  }
  return {layout,status,apply};
})();
