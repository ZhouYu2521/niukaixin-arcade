const electabuzzArt=(()=>{
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const phase=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  const pals=as=>[as.A,as.F].filter(alive);
  const foes=as=>[as.E,as.B,as.C].filter(alive);
  function sheet(api,k,p,pt,end){
    const im=api.image('move-art/electabuzz-'+k+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*p),cols=im.naturalWidth/144,c=api.layers;c.save();c.translate(Math.round(pt[0]),Math.round(pt[1]));
    if(end)c.transform((end[0]-pt[0])/104,(end[1]-pt[1])/104,0,1,0,0);
    c.sprite(im,f%cols*144,Math.floor(f/cols)*56,144,56,-20,-32,144,56);c.restore();
  }
  function layout(as,plan){
    for(const a of Object.values(as)){a.cleanHud=true;a.mark='';}
    Object.assign(as.S,{x:111,y:104,support:!plan.branch,bolts:[]});
    if(as.A)Object.assign(as.A,{id:37,x:137,y:116,baseInterval:1160,round:.12,attackReach:126,target:'E'});
    if(as.F)Object.assign(as.F,{id:25,x:74,y:86,baseInterval:700,round:.12,attackReach:140,target:'E'});
    if(as.E)Object.assign(as.E,{x:plan.branch?143:199,y:104});
    if(as.B)Object.assign(as.B,{x:174,y:91});
  }
  function damage(b,n){const block=Math.min(n,b.shield||0);b.shield=(b.shield||0)-block;const lost=Math.min(n-block,b.hp);b.hp-=lost;return lost;}
  function status(as,t,api){
    const s=as.S,partner=as[s.partner];
    if(alive(s)&&alive(partner))sheet(api,'wire',t%760/760,s.hand,partner.body);
    if(s.stored)sheet(api,'muscle',t%480/480,s.hand);
    for(const shot of s.bolts){const a=as[shot.from],b=as[shot.to],age=s.now-shot.at;
      if(age>=0&&age<210)sheet(api,'bolt',age/210,a.hand,b.body);
      if(shot.done&&age>=120&&age<280)sheet(api,'punch',(age-120)/160,b.body);
    }
    if(s.feedAt!==undefined&&s.now-s.feedAt<300&&alive(partner))sheet(api,'feed',phase(s.now-s.feedAt,0,300),s.hand,partner.body);
  }
  function fire(as,a,at){
    const eligible=foes(as).filter(t=>dist(a,t)<=a.attackReach);
    const b=eligible.find(e=>e.key===a.target)||eligible.sort((l,r)=>dist(a,l)-dist(a,r))[0];if(!b)return false;
    as.S.bolts.push({from:a.key,to:b.key,at,done:false});a.shotAt=at;return true;
  }
  function prepare(as,beat,start,p,dt){
    const s=as.S,end=start+dt*p;
    if(s.support&&alive(s)&&!alive(as[s.partner]))s.partner=pals(as).sort((l,r)=>dist(s,l)-dist(s,r))[0]?.key;
    const feed=beat.some(e=>e.word==='充电馈送'),shoot=beat.some(e=>e.word==='协同交战')||feed;
    for(let now=start;now<end;){
      const next=Math.min(now+10,end);
      for(const a of pals(as)){
        if(!shoot)continue;
        const connected=a.key===s.partner,boost=connected?1+Math.min(.65,Math.max(0,(a.baseInterval-420)/1250)):1;
        a.round+=(next-now)*boost/a.baseInterval;
        if(feed&&connected&&dist(s,a)<=150&&now<start+240&&next>=start+240){s.feedAt=start+240;a.round=1;}
        if(a.round>=1)a.round=fire(as,a,next)?a.round-1:1;
      }
      for(const shot of s.bolts)if(!shot.done&&next>=shot.at+120){shot.done=true;const b=as[shot.to];if(alive(b))damage(b,5);}
      now=next;
    }
    s.bolts=s.bolts.filter(v=>end-v.at<290);s.now=end;
  }
  function apply(as,ev,p,live,fx,plan,dt,api){
    const s=as.S,{word,from,to,n}=ev,a=as[from],b=as[to];
    if(word==='盾值'){if(p>=.2)a.shield=n;return true;}
    if(word==='守位'||!alive(a))return true;
    if(word==='协同交战'||word==='充电馈送'){
      if(live){
        if(word==='充电馈送')s.frame=api.cel(s,p,.26,true);
        for(const ally of pals(as)){const age=s.now-ally.shotAt;
          if(age>=0&&age<180){ally.frame=api.cel(ally,.40+age/700,.42,false);}}
      }return true;
    }
    if(!alive(b))return true;
    const ranged=word==='导电脉冲'||word==='敌方射击',combo=word==='雷鼓连击',own=a===s;
    const d=dist(a,b);if(d>(ranged?120:50))return true;
    a.face=Math.sign(b.x-a.x)||a.face;const run=phase(p,.02,.28),gap=ranged?0:Math.max(0,d-18);
    if(gap&&d){a.x+=(b.x-a.x)*gap*run/d;a.y+=(b.y-a.y)*gap*run/d;}
    const beats=combo?[.37,.53,.72]:[.53];
    if(live){if(gap&&run>0&&run<1)a.walk=gap*run;
      else{const punch=combo?Math.min(2,Math.max(0,beats.findLastIndex(h=>p>=h-.08))):0;
        a.frame=api.cel(a,combo?phase(p,beats[punch]-.10,beats[punch]+.13):p,combo?.43:.53,punch%2===1);}}
    if(live&&ranged&&p>=.24&&p<.61)fx.push(()=>sheet(api,'bolt',phase(p,.24,.61),own?[s.head[0],s.bounds[1]+4]:a.hand,b.body));
    for(const h of beats){
      if(p<h||!alive(b))continue;
      const stored=own&&!s.support&&word==='电弧勾拳'&&s.stored;
      const lost=damage(b,(combo?8:own?14:12)+(stored?7:0));
      if(stored)s.stored=false;
      if(!own&&!ranged&&b===s&&!s.support&&lost>0)s.stored=true;
      if(live&&p<h+.15){const u=phase(p,h,h+.15);b.hit=u;fx.push(()=>sheet(api,stored?'charged':'punch',u,b.body));}
    }return true;
  }
  return {layout,status,prepare,apply};
})();
