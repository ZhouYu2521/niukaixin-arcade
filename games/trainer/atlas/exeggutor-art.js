const exeggutorArt=(()=>{
  const geo=[[-13,-23,14,4,-1,-6,-1,-8,-8,-11],[-12,-25,12,2,-1,-9,-1,-16,-9,-12],[-12,-26,12,1,-1,-10,-1,-17,-9,-13],[-12,-23,12,4,-1,-6,-1,-3,-8,-7],[-15,-14,14,12,-1,0,-1,6,-6,2],[-14,-14,15,12,0,0,0,6,-5,2],[-15,-14,14,12,-1,0,-1,6,-6,2],[-14,-14,15,12,0,0,0,6,-5,2],[-15,-14,14,12,-1,0,-1,6,-6,2],[-14,-14,15,12,0,0,0,6,-5,2],[-15,-14,14,12,-1,0,-1,6,-6,2],[-13,-19,14,8,-1,-2,-1,-4,-8,-7]];
  if(moveAnchors[103][1].length===62)moveAnchors[103][1].push(...geo);
  const phase=(v,a,b)=>Math.max(0,Math.min(1,(v-a)/(b-a)));
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const foes=as=>[as.E,as.B,as.C].filter(alive);
  function sheet(api,kind,p,pt){
    const im=api.image('move-art/exeggutor-'+kind+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*p),cols=im.naturalWidth/56;
    api.layers.sprite(im,f%cols*56,Math.floor(f/cols)*48,56,48,Math.round(pt[0])-28,Math.round(pt[1])-26,56,48);
  }
  function layout(as,plan){
    for(const a of Object.values(as)){a.cleanHud=true;a.mark='';}
    Object.assign(as.S,{x:82,y:100,focusRoute:!!plan.branch,chain:0});
    if(as.E)Object.assign(as.E,{x:169,y:84});
    if(as.B)Object.assign(as.B,{id:143,x:204,y:104});
    if(as.C)Object.assign(as.C,{x:178,y:122});
  }
  function status(as,t,api){
    for(const e of foes(as))if(e.sleepEnd>as.S.ms)sheet(api,'asleep',t%770/770,[e.x,e.bounds[1]-2]);
  }
  function hurt(e,n){const shield=Math.min(n,e.shield||0);e.shield=(e.shield||0)-shield;e.hp=Math.max(0,e.hp-n+shield);}
  function apply(as,ev,p,live,fx,plan,dt,api){
    const s=as.S,a=as[ev.from],w=ev.word,b=as[ev.to];
    if(w==='=')return false;
    if(w==='守位')return true;
    if(w==='撤远'){
      const travel=67*p;a.x+=travel;if(live&&p<1){a.face=1;a.walk=travel;}return true;
    }
    if(!alive(s))return true;
    const egg=w==='炸蛋',sleep=w==='催眠术',mind=w==='神通力';
    const radius=sleep||egg?150:mind?145:140,targets=foes(as).filter(e=>dist(s,e)<=radius);
    if(!targets.length){if(mind){s.chain=0;s.tracked=null;}return true;}
    let volleys;
    if(s.focusRoute){
      const stat=e=>e.baseMaxHp??baseProfiles[e.id][0][0];
      const chosen=targets.sort((l,r)=>stat(r)-stat(l)||dist(s,l)-dist(s,r))[0];
      const ordinal=s.tracked===chosen.key?s.chain+1:1;
      volleys=(!sleep&&ordinal%3===0?[0,1,2]:[sleep?1:(ordinal-1)%3]).map(head=>({head,target:chosen}));
      if(mind&&p>=.28){s.tracked=chosen.key;s.chain=ordinal;}
    }else{
      targets.sort((l,r)=>Number(r===b)-Number(l===b)||dist(s,l)-dist(s,r));
      volleys=[0,1,2].map(head=>({head,target:targets[head%targets.length]}));
    }
    if(live)s.frame=62+(p<.16?0:p<.26?1:p<.44?2:p<.76?3:11);
    const starts=[.26,.31,.36],kind=egg?'egg':sleep?'sleep':mind?'mind':'seed';
    for(const {head,target} of volleys){
      const launch=s.focusRoute?.28:starts[head],land=launch+(egg?.44:.33);
      if(live&&p>=launch&&p<land){
        const u=phase(p,launch,land);
        fx.push(()=>{
          // The forward-facing source Shoot cels show three mouths. The center
          // mouth sits a little lower than its two neighbors during the release.
          const x=s.head[0]+[-6,0,6][head],y=s.head[1]+[0,2,0][head];
          const dst=target.body,arc=egg?20:mind?4+head*3:3+head*2;
          sheet(api,kind,u,[x+(dst[0]-x)*u,y+(dst[1]-y)*u-arc*Math.sin(Math.PI*u)]);
        });
      }
      if(p>=land&&alive(target)){
        if(sleep){
          if(!target.sleepImmune&&target.canSleep!==false){target.sleepSince=s.start+land*dt;target.sleepEnd=target.sleepSince+2100;target.sleepSource='enemy';}
        }else hurt(target,egg?13:mind?10:7);
        if(live&&p<land+.19){target.hit=phase(p,land,land+.19);fx.push(()=>sheet(api,egg?'burst':'hit',phase(p,land,land+.19),target.body));}
      }
    }
    return true;
  }
  function prepare(as,start,p,dt){as.S.start=start;as.S.ms=start+p*dt;}
  return {layout,status,apply,prepare};
})();
