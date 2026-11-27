const chanseyArt=(()=>{
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const allies=as=>[as.A,as.F].filter(alive);
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const phase=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  function sheet(api,k,p,point){
    const im=api.image('move-art/chansey-'+k+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*p),cols=im.naturalWidth/64;
    api.layers.sprite(im,f%cols*64,Math.floor(f/cols)*56,64,56,Math.round(point[0])-32,Math.round(point[1])-32,64,56);
  }
  function layout(as,plan){
    const {S,A,F,E}=as;for(const a of Object.values(as)){a.mark='';a.cleanHud=true;}
    Object.assign(S,{x:107,y:105,eggRoute:!!plan.branch});
    if(A)Object.assign(A,{x:146,y:107});
    if(F)Object.assign(F,{x:plan.slot==='trait'&&plan.branch?183:153,y:87});
    if(E)Object.assign(E,{x:plan.slot==='basic'?145:198,y:109});
  }
  const names={poison:'中毒',burn:'灼伤',para:'麻痹'};
  const flags={poison:['capVenom','poisoned','nidoPoison'],burn:['burned','emberBurn','burning','arcanineBurn','charBurn'],para:['paralyzed']};
  const timers={poison:['poisonUntil','mukPoisonUntil','venomUntil','gasPoisonEnd'],burn:['burnUntil'],para:['shockUntil','paralysisUntil']};
  function afflicted(a,k,now){
    if(k==='poison')return poisonVisual.end(a,now)>now;
    return a.mark===names[k]||flags[k].some(f=>a[f])||timers[k].some(f=>a[f]>now&&(f!=='poisonUntil'||(a.poisonSince??-Infinity)<=now))||
      (k==='poison'&&Object.values(a.poisons||{}).some(end=>end>now));
  }
  function cure(a,k){if(a.mark===names[k])a.mark='';for(const f of flags[k])delete a[f];for(const f of timers[k])delete a[f];if(k==='poison'){a.poisons={};delete a.poisonSince;delete a.gasNextTick;delete a.mukNextTick;}if(k==='burn')delete a.nextBurn;}
  function status(as,t,api){
    for(const a of allies(as)){
      if(a.eggShield>0)sheet(api,'shield',t%830/830,a.body);
      for(const [i,k] of Object.keys(names).entries())if(k!=='poison'&&afflicted(a,k,as.S.ms))sheet(api,k,t%730/730,[a.x+(i-1)*5,a.bounds[1]-3]);
    }
  }
  function expire(a,at){
    if(a.eggShield>0&&at>=a.eggEnd){a.shield=Math.max(0,(a.shield||0)-a.eggShield);a.eggShield=0;}
  }
  function feed(as,a,n,at){
    if(!alive(a))return;
    const rest=Math.max(0,n-(100-a.hp));a.hp=Math.min(100,a.hp+n);
    if(rest>0&&as.S.eggRoute&&allies(as).includes(a)&&dist(a,as.S)<=60){
      expire(a,at);
      const old=a.eggShield||0,now=Math.min(18,old+rest);
      a.shield=(a.shield||0)+now-old;a.eggShield=now;a.eggEnd=at+1700;
    }
  }
  function injure(a,n,at){
    expire(a,at);const block=Math.min(a.shield||0,n);
    a.shield=(a.shield||0)-block;a.eggShield=Math.max(0,(a.eggShield||0)-block);
    a.hp=Math.max(0,a.hp-n+block);
  }
  function fly(api,fx,k,u,src,dst){
    fx.push(()=>{const l=src.hand,r=dst.body;sheet(api,k,u,[l[0]+(r[0]-l[0])*u,l[1]+(r[1]-l[1])*u-12*Math.sin(Math.PI*u)]);});
  }
  function apply(as,ev,p,live,fx,plan,dt,api){
    const {word,from,to}=ev,s=as.S,a=as[from];let b=as[to];
    if(word==='=')return false;
    if(word==='守位')return true;
    if(!alive(a))return true;
    if(word==='离场'){if(p>=.85)a.hidden=true;else if(live){a.x+=40*p;a.walk=40*p;}return true;}
    if(['染毒','染火','麻痹'].includes(word)){
      if(p>=.30)a[{染毒:'poisonUntil',染火:'burnUntil',麻痹:'shockUntil'}[word]]=s.start+.30*dt+5800;
      return true;
    }
    if(word==='治愈铃声'){
      const hit=.48;
      if(live){s.frame=api.cel(s,p,.30,true);if(p>.26&&p<.7)fx.push(()=>sheet(api,'bell',phase(p,.26,.7),s.hand));}
      if(p>=hit)for(const ally of allies(as)){
        if(dist(s,ally)>90)continue;
        const k=Object.keys(names).find(type=>afflicted(ally,type,s.start+dt*hit));if(!k)continue;
        if(k==='poison')poisonVisual.clear(ally,s.start+dt*hit);else cure(ally,k);if(live&&p<.80)fx.push(()=>sheet(api,'bell',phase(p,hit,.8),ally.body));
      }
      return true;
    }
    if(word==='轻拍'||word==='来击'){
      if(!alive(b))return true;
      const hit=.57,d=dist(a,b);if(word==='轻拍'&&d>50)return true;
      a.face=Math.sign(b.x-a.x)||a.face;
      if(word==='轻拍'&&d){const walk=Math.max(0,d-15)*phase(p,.03,.34);a.x+=(b.x-a.x)*walk/d;a.y+=(b.y-a.y)*walk/d;if(live&&p<.34)a.walk=walk;}
      if(live)a.frame=api.cel(a,p,hit,false);
      if(p>=hit){injure(b,word==='轻拍'?13:8,s.start+hit*dt);if(live&&p<.82)fx.push(()=>sheet(api,'slap',phase(p,hit,.82),b.body));}
      return true;
    }
    if(word==='生蛋'||word==='递蛋'){
      const partners=allies(as);
      b=partners.filter(t=>dist(a,t)<=(word==='生蛋'?150:65)).sort((l,r)=>l.hp-r.hp||dist(a,l)-dist(a,r))[0];
      if(!partners.length&&word==='生蛋')b=a;
    }
    if(!alive(b))return true;
    const urgent=!s.eggRoute&&a===s&&b!==s&&b.hp<30,hit=.64,at=s.start+dt*hit;
    const other=urgent?allies(as).filter(t=>t!==b&&t.hp<100&&dist(b,t)<=60).sort((l,r)=>l.hp-r.hp)[0]:null;
    const amount=urgent?26:word==='递蛋'?14:18;
    if(live){
      a.face=Math.sign(b.x-a.x)||a.face;a.frame=api.cel(a,p,.31,true);
      if(p>=.28&&p<hit)fly(api,fx,'egg',phase(p,.28,hit),a,b);
    }
    if(p>=hit){
      feed(as,b,amount,at);
      if(live&&p<.91)fx.push(()=>sheet(api,urgent?'urgent':'heal',phase(p,hit,.91),b.body));
      if(other){
        if(live&&p<.82)fly(api,fx,'heal',phase(p,hit,.82),b,other);
        if(p>=.82){feed(as,other,6,s.start+.82*dt);if(live)fx.push(()=>sheet(api,'heal',phase(p,.82,1),other.body));}
      }
    }
    return true;
  }
  function prepare(as,start,p,dt){as.S.start=start;as.S.ms=start+p*dt;for(const a of allies(as))expire(a,start);}
  function finish(as){for(const a of allies(as))expire(a,as.S.ms);}
  return {layout,status,apply,prepare,finish};
})();
