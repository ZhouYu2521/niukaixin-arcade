// The snout targets one unit. The defensive route instead evaluates an
// actual threat to a living shooter, then aims its fan along that direction.
const seadraArt=(()=>{
  const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
  const phase=(p,a,b)=>clamp((p-a)/(b-a));
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const foes=actors=>['E','B','C'].map(k=>actors[k]).filter(alive);
  function sheet(api,k,q,x,y,angle=0){
    const im=api.image('move-art/seadra-'+k+'.png');if(!im.naturalWidth)return;
    const l=api.layers,f=Math.round(25*clamp(q)),cols=im.naturalWidth/88;l.save();l.translate(Math.round(x),Math.round(y));l.rotate(angle);
    l.sprite(im,f%cols*88,Math.floor(f/cols)*64,88,64,-44,-38,88,64);l.restore();
  }
  function layout(actors,plan){
    const {S,E,B,C,A}=actors;for(const a of Object.values(actors)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:88,y:107,face:1,sniper:!plan.branch,spiny:!!plan.branch,focus:'E',stingSeed:33});
    Object.assign(E,{x:167,y:106});if(B)Object.assign(B,{id:16,x:177,y:118,accuracySeed:12});
    if(C)Object.assign(C,{x:195,y:95});if(A)Object.assign(A,{x:60,y:119,isShooter:true});
    if(!plan.branch&&plan.slot==='trait')Object.assign(E,{x:134,y:107});
    if(plan.branch&&plan.slot==='trait'){
      Object.assign(S,{x:126,y:107});Object.assign(E,{x:149,y:107});Object.assign(B,{x:191,y:99});Object.assign(C,{x:130,y:127});
    }
    if(plan.branch&&plan.slot!=='trait'){Object.assign(E,{x:143,y:102});Object.assign(B,{x:181,y:119});}
    if(plan.branch&&plan.slot==='basic')Object.assign(C,{x:89,y:128});
  }
  function status(actors,time,api){
    const s=actors.S,q=time%730/730;
    if(s.sniper)sheet(api,'muzzle',q,...s.head);
    if(s.spiny)sheet(api,'spines',q,s.body[0]-6*s.face,s.body[1]-1);
  }
  function hurt(b,n){const absorbed=Math.min(n,Math.max(0,b.shield||0));b.shield=(b.shield||0)-absorbed;b.hp=Math.max(0,b.hp-n+absorbed);}
  function sample(a,key,fallback){a[key]=((a[key]??fallback)*16807)%2147483647;return a[key]%100;}
  function projectile(api,k,u,a,b,off=0){
    const dx=b[0]-a[0],dy=b[1]-a[1];sheet(api,k,u,a[0]+dx*u,a[1]+dy*u+off*Math.sin(u*Math.PI),Math.atan2(dy,dx));
  }
  function shot(s,b,p,live,fx,api,strong){
    if(!alive(b)||dist(s,b)>(strong?170:150))return;
    const range=dist(s,b),launch=strong?.46:.21,hit=launch+.34*range/(strong?170:150);
    const damage=strong?26:Math.round(10+12*clamp(range/150));s.face=Math.sign(b.x-s.x)||s.face;
    if(p>=hit)hurt(b,damage);if(!live)return;
    s.frame=p<.10?0:p<launch?37:p<hit+.07?40:0;
    if(strong&&p>=.1&&p<launch)fx.push(()=>{const q=phase(p,.1,launch);sheet(api,'sight',q,...b.body);sheet(api,'muzzle',q,...s.head);});
    if(p>=launch&&p<hit)fx.push(()=>projectile(api,strong?'pressure':'round',phase(p,launch,hit),s.head,b.body));
    if(p>=hit&&p<hit+.23)fx.push(()=>sheet(api,'hit',phase(p,hit,hit+.23),...b.body));
  }
  function threats(actors,range){
    const s=actors.S,back=['A','F'].map(k=>actors[k]).filter(a=>alive(a)&&a.isShooter&&dist(a,s)<=150);
    return foes(actors).map(b=>{
      const rear=back.find(a=>b.pressTarget===a.key&&(a.x-b.x)*(b.vx||0)+(a.y-b.y)*(b.vy||0)>0);
      return {b,rear};
    }).filter(e=>e.rear&&dist(s,e.b)<=range).sort((a,b)=>dist(a.b,a.rear)-dist(b.b,b.rear));
  }
  function smoke(actors,p,dt,live,fx,api){
    const s=actors.S,b=threats(actors,150)[0]?.b;if(!b)return;
    const launch=.25,hit=launch+.41*dist(s,b)/150;s.face=Math.sign(b.x-s.x)||1;
    if(p>=hit&&b.canBlind!==false&&!b.blindImmune)b.smokeUntil=s.start+dt*hit+1450;
    if(live){s.frame=p<.15?0:p<launch?37:p<.48?40:0;
      if(p>=launch&&p<hit)fx.push(()=>projectile(api,'puff',phase(p,launch,hit),s.head,b.head,-2));
      if(p>=hit&&p<hit+.28)fx.push(()=>sheet(api,'cloud',phase(p,hit,hit+.28),...b.head));}
  }
  function fan(actors,p,live,fx,api){
    const s=actors.S,lead=threats(actors,115)[0]?.b;if(!lead)return;
    const d=dist(s,lead)||1,ux=(lead.x-s.x)/d,uy=(lead.y-s.y)/d,angle=Math.atan2(uy,ux);
    const launch=.24,span=.47;s.face=Math.sign(ux)||1;
    if(live){s.frame=p<.16?0:p<launch?37:p<.49?40:0;
      if(p>=launch&&p<launch+span)fx.push(()=>{
        const u=phase(p,launch,launch+span);
        for(const delta of [-.49,-.27,0,.27,.49]){
          const dir=angle+delta,x=s.x+Math.cos(dir)*115*u,y=s.y-8+Math.sin(dir)*115*u;
          sheet(api,'needle',u,x,y,dir);
        }
      });}
    for(const b of foes(actors)){
      const r=dist(s,b),dx=b.x-s.x,dy=b.y-s.y;if(r>115||dx*ux+dy*uy<r*Math.cos(Math.PI/6))continue;
      const at=launch+span*r/115;if(p>=at)hurt(b,12);
      if(live&&p>=at&&p<at+.19)fx.push(()=>sheet(api,'hit',phase(p,at,at+.19),...b.body));
    }
  }
  function incoming(s,a,b,p,dt,live,fx,api,melee,basic){
    if(!alive(a)||!alive(b)||(melee&&dist(a,b)>34))return;
    const hit=.52,at=s.start+dt*hit,dir=Math.sign(b.x-a.x)||-1;
    let connects=true,proc=false;
    if(p>=hit){const roll=sample(a,'accuracySeed',12);connects=!(a.smokeUntil>at)||roll<55;
      if(connects){hurt(b,11);
        if(melee&&basic&&b===s&&s.spiny&&alive(a)){
          proc=sample(s,'stingSeed',33)<30&&!a.poisonImmune&&a.canPoison!==false;
          if(proc){a.venomUntil=at+2800;a.venomTick=at+760;}
        }
      }}
    if(!live)return;a.face=dir;a.frame=p<.18?0:p<.33?4:p<.60?6:0;
    if(!melee&&p>=.24&&p<hit+.11)fx.push(()=>{
      // Peek the incoming roll before impact, so a miss follows one trajectory throughout the flight.
      const peek=p>=hit?connects:!(a.smokeUntil>at)||(((a.accuracySeed??12)*16807)%2147483647)%100<55;
      const end=[b.body[0]+(peek?0:16*dir),b.body[1]+(peek?0:-15)];
      if(peek&&p>=hit)return;
      projectile(api,'round',phase(p,.24,peek?hit:hit+.11),a.head,end);
    });
    if(connects&&p>=hit&&p<hit+.22)fx.push(()=>sheet(api,'hit',phase(p,hit,hit+.22),...b.body));
    if(proc&&p<hit+.28)fx.push(()=>sheet(api,'sting',phase(p,hit,hit+.28),...s.body));
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    if(plan.mon.id!==117)return false;
    const s=actors.S,a=actors[event.from],b=actors[event.to],group=plan.beats?.find(g=>g.includes(event))||[event];
    if(group[0]===event){s.start=s.now||0;s.now=s.start+p*dt;}
    switch(event.word){
      case '吻管点射':case '聚压水炮':shot(s,actors[s.focus],p,live,fx,api,event.word==='聚压水炮');break;
      case '向射手逼近':case '敌方换线':case '拉远距离':{
        const delta=event.word==='拉远距离'?52:event.word==='敌方换线'?12:-22;
        a.x+=delta*p;a.vx=delta;a.vy=0;a.pressTarget=event.word==='向射手逼近'?event.to:null;
        a.face=Math.sign(delta);if(live)a.walk=Math.abs(delta)*p;break;
      }
      case '遮目烟雾':smoke(actors,p,dt,live,fx,api);break;
      case '水针扇射':fan(actors,p,live,fx,api);break;
      case '近战普攻':case '近战技能':case '普攻射击':incoming(s,a,b,p,dt,live,fx,api,event.word!=='普攻射击',event.word!=='近战技能');break;
      case '观察':break;
      default:return false;
    }
    if(group.at(-1)===event)for(const e of foes(actors)){
      while(e.venomTick<=s.now&&e.venomTick<e.venomUntil&&alive(e)){const hp=e.hp;hurt(e,3);if(e.hp<hp)e.poisonTickAt=e.venomTick;e.venomTick+=760;}
    }
    return true;
  }
  return {layout,status,apply};
})();
