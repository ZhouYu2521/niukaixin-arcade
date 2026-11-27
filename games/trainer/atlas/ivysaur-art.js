// Original pixelfx vines, seed, sap and root sheets. A single damage receipt
// drives each return; seed ticks and healing arrivals use battle time.
const ivysaurArt=(()=>{
  const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
  const phase=(p,a,b)=>clamp((p-a)/(b-a));
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const max=a=>a.maxHp||100;
  const current=a=>a.hp*max(a)/100;
  const foes=actors=>['E','B','C'].map(k=>actors[k]).filter(alive);
  const allies=actors=>['A','F'].map(k=>actors[k]).filter(alive);
  function sheet(api,name,q,start,end){
    const im=api.image('move-art/ivy-'+name+'.png');if(!im.naturalWidth)return;
    const f=Math.round(clamp(q)*25),l=api.layers;l.save();l.translate(Math.round(start[0]),Math.round(start[1]));
    if(end)l.transform((end[0]-start[0])/72,(end[1]-start[1])/72,0,1,0,0);
    l.sprite(im,f%4*108,Math.floor(f/4)*64,108,64,-16,-41,108,64);l.restore();
  }
  function bud(a){const g=moveAnchors[a.id][1][a.frame];return [a.spriteX+a.face*(g[0]+(g[2]-g[0])*.45),a.body[1]-g[5]+g[1]+4];}
  function shield(api,a,q){
    const im=api.image('move-art/machoke-shield.png');if(!im.naturalWidth)return;
    const f=Math.round(q*25);api.layers.sprite(im,f%5*64,Math.floor(f/5)*48,64,48,a.body[0]-32,a.body[1]-27,64,48);
  }
  function layout(actors,plan){
    const {S,E,A,B,C,F}=actors;for(const a of Object.values(actors)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:111,y:106,face:1,focus:'E',longVine:!plan.branch,rootedBud:!!plan.branch,returns:[]});
    Object.assign(E,{x:182,y:107});if(A)Object.assign(A,{x:69,y:113,rear:true});
    if(B)Object.assign(B,{x:177,y:97});if(C)Object.assign(C,{x:239,y:106});if(F)Object.assign(F,{x:139,y:96});
    if(!plan.branch&&plan.slot==='trait')E.x=227;
    if(!plan.branch&&plan.slot==='skill'){
      Object.assign(S,{x:128,y:105});Object.assign(E,{x:145,y:116});
      Object.assign(B,{x:158,y:97});Object.assign(C,{x:278,y:106});
    }
    if(plan.branch&&plan.slot==='basic')S.hp=47;
    if(plan.branch&&plan.slot==='trait'){
      Object.assign(E,{hp:22,shield:14});Object.assign(A,{x:144,y:119,hp:32});Object.assign(F,{x:120,y:89,hp:52});
    }
    if(plan.branch&&plan.slot==='skill'){
      Object.assign(S,{hp:47});Object.assign(E,{x:166,y:109,hp:68});Object.assign(B,{x:215,y:96,hp:91});
      Object.assign(C,{x:271,y:116,hp:100});Object.assign(A,{x:140,y:122,hp:48});
    }
  }
  function status(actors,time,api){
    const s=actors.S,q=time%880/880;
    sheet(api,s.longVine?'vinebud':'rootbud',q,s.longVine?bud(s):[s.body[0],s.y-1]);
    for(const e of foes(actors)){
      if(e.ivyParasite)sheet(api,'sprout',q,[e.body[0],e.bounds[1]+4]);
      if(e.shield>0)shield(api,e,q);
    }
    for(const t of s.returns||[]){
      const src=actors[t.source],recipient=actors[t.recipient],age=s.now-t.at;
      if(age>=0&&age<320&&src.body)sheet(api,'drain',age/320,src.body,bud(s));
      if(age>=310&&age<565&&alive(recipient))sheet(api,'root',(age-310)/255,bud(s),recipient.body);
      if(age>=308&&age<535&&t.selfGain>0)sheet(api,'bloom',(age-308)/227,s.body);
      if(age>=545&&age<800&&alive(recipient)&&t.allyGain>0)sheet(api,'bloom',(age-545)/255,recipient.body);
    }
  }
  function loss(b,n){
    const blocked=Math.min(n,Math.max(0,b.shield||0)),actual=Math.min(b.hp,n-blocked);
    b.shield=(b.shield||0)-blocked;b.hp-=actual;return actual*max(b)/100;
  }
  function gain(a,n){const old=a.hp;a.hp=Math.min(100,old+100*n/max(a));return a.hp-old;}
  function siphon(s,b,n,at,ratio){
    const actual=loss(b,n);
    if(actual>0)s.returns.push({source:b.key,amount:actual,at,ratio});
  }
  function position(actors,a,t){
    const s=actors.S,old=s.origins?.[a.key];
    if(!old||s.now===s.start)return a;
    const q=phase(t,s.start,s.now);return {x:old.x+(a.x-old.x)*q,y:old.y+(a.y-old.y)*q};
  }
  function patient(actors,at){
    const s=actors.S;return allies(actors).filter(a=>a.hp<100&&dist(position(actors,a,at),position(actors,s,at))<=60)
      .sort((a,b)=>a.hp-b.hp||dist(a,s)-dist(b,s))[0];
  }
  function clock(actors){
    const s=actors.S;if(!alive(s))return;
    const events=[];
    for(const e of foes(actors)){
      const tick=e.ivyParasite;if(!tick||tick.owner!==s.key)continue;
      while(tick.next<=s.now){events.push({kind:'tick',at:tick.next,b:e});tick.next+=900;}
    }
    function queue(t){
      if(!t.selfPaid&&t.at+310<=s.now)events.push({kind:'self',at:t.at+310,t});
      if(!t.allyPaid&&t.at+545<=s.now)events.push({kind:'ally',at:t.at+545,t});
    }
    for(const t of s.returns)queue(t);
    while(events.length){
      events.sort((a,b)=>a.at-b.at);
      const e=events.shift();
      if(e.kind==='tick'){
        if(!alive(e.b))continue;const n=s.returns.length;
        siphon(s,e.b,8,e.at,1);
        if(s.returns.length>n)queue(s.returns.at(-1));
        if(!alive(e.b))delete e.b.ivyParasite;
      }else if(e.kind==='self'){
        e.t.selfPaid=true;e.t.selfGain=gain(s,e.t.amount*e.t.ratio);e.t.recipient=patient(actors,e.at)?.key;
      }else{
        const recipient=patient(actors,e.at);e.t.allyPaid=true;e.t.recipient=recipient?.key;
        if(recipient)e.t.allyGain=gain(recipient,e.t.amount);
      }
    }
    s.returns=s.returns.filter(t=>s.now<t.at+815);
  }
  function threatens(b,rear){
    const vx=b.ivyVx||0,vy=b.ivyVy||0,dx=rear.x-b.x,dy=rear.y-b.y;
    return vx*dx+vy*dy>0&&Math.abs(vx*dy-vy*dx)<=22*Math.hypot(vx,vy);
  }
  function castVine(actors,p,live,fx,api,hook){
    const s=actors.S,rear=allies(actors).filter(a=>a.rear);
    const score=e=>Math.min(...rear.filter(a=>threatens(e,a)).map(a=>dist(e,a)));
    const b=hook?foes(actors).filter(e=>dist(s,e)<=110&&Number.isFinite(score(e))).sort((a,b)=>score(a)-score(b))[0]:actors[s.focus];
    if(!alive(b)||dist(s,b)>(hook?110:100))return;
    const dir=Math.sign(b.x-s.x)||s.face,hit=.60;
    if(hook){
      const guard=rear.filter(r=>threatens(b,r)).sort((a,c)=>dist(a,b)-dist(c,b))[0];
      const forward=Math.sign(s.x-guard.x)||s.face,u=phase(p,.63,.85);
      b.x+=(s.x+forward*28-b.x)*u;b.y+=(s.y+1-b.y)*u;
      if(u===1){b.ivyVx=0;b.ivyVy=0;}
      s.face=forward;
    }else{s.face=dir;if(p>=hit)loss(b,14);}
    if(live){s.frame=api.cel(s,p,hit,false);
      fx.push(()=>sheet(api,hook?'hook':'whip',p,bud(s),[b.body[0]-3*Math.sign(b.x-s.x),b.body[1]]));}
  }
  function seed(actors,p,dt,live,fx,api){
    const s=actors.S,b=foes(actors).filter(e=>dist(s,e)<=150&&!e.ivyParasite&&!e.ivySeed&&!e.seedImmune&&e.canSeed!==false)
      .sort((a,b)=>current(b)-current(a)||dist(a,s)-dist(b,s))[0];
    if(!b)return;s.face=Math.sign(b.x-s.x)||1;
    if(p>=.71)b.ivyParasite={owner:s.key,next:s.start+dt*.71+680};
    if(live){s.frame=api.cel(s,p,.18,true);fx.push(()=>sheet(api,'seed',p,bud(s),[b.body[0],b.bounds[1]+4]));}
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    if(plan.mon.id!==2)return false;
    const s=actors.S,a=actors[event.from],group=plan.beats?.find(g=>g.includes(event))||[event];
    s.returns??=[];s.focus??='E';
    if(group[0]===event){s.start=s.now||0;s.now=s.start+p*dt;s.origins=Object.fromEntries(Object.values(actors).map(e=>[e.key,{x:e.x,y:e.y}]));}
    switch(event.word){
      case '长藤抽击':case '回拉来敌':castVine(actors,p,live,fx,api,event.word==='回拉来敌');break;
      case '弹射寄种':seed(actors,p,dt,live,fx,api);break;
      case '生命汲流':{
        const b=actors[s.focus];if(alive(b)&&dist(s,b)<=100){
          s.face=Math.sign(b.x-s.x)||1;if(p>=.12)siphon(s,b,14,s.start+dt*.12,.5);
          if(live)s.frame=api.cel(s,p,.16,true);
        }break;
      }
      case '切向后排':case '侧路转身':case '跨入藤距':case '撤出根系':{
        const delta={'切向后排':-40,'侧路转身':14,'跨入藤距':-26,'撤出根系':52}[event.word];
        a.x+=delta*p;a.face=Math.sign(delta);a.ivyVx=delta;a.ivyVy=0;if(live)a.walk=Math.abs(delta)*p;break;
      }
      case '守住阵位':break;
      default:return false;
    }
    if(group.at(-1)===event&&s.rootedBud)clock(actors);
    return true;
  }
  return {layout,status,apply};
})();
