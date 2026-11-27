const dittoArt=(()=>{
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const phase=(v,a,b)=>Math.max(0,Math.min(1,(v-a)/(b-a)));
  function sheet(api,k,p,x,y){
    const im=api.image('move-art/ditto-'+k+'.png');if(!im.naturalWidth)return;
    const i=Math.round(p*25),cols=im.naturalWidth/64;
    api.layers.sprite(im,i%cols*64,Math.floor(i/cols)*64,64,64,Math.round(x)-32,Math.round(y)-40,64,64);
  }
  // Copies keep a snapshot of the source's selected move slots. Use the
  // source species' real move renderer, including its range and splash rules.
  const examples={
    26:{branch:1,art:()=>raichuArt,basic:'电球',skill:'连锁',reach:150},
    34:{branch:1,art:()=>nidokingArt,basic:'投石',skill:'震地',reach:145},
    7:{branch:0,basic:'水枪',skill:null,reach:140}
  };
  function babyMoves(id){
    const mon=reviewRoster.find(row=>row.id===id);
    if(!mon?.baby)return null;
    const score=reviewScores.get(String(id))?.[0];
    const raw=score?.match(/S>E([^0-9,+|]+)/)?.[1];
    return raw?{branch:0,basic:raw,skill:null,reach:parseFloat(mon.aim[0].basic.distance.match(/[0-9.]+/)?.[0])||60}:null;
  }
  function layout(as,plan){
    for(const a of Object.values(as)){a.cleanHud=true;a.mark='';}
    Object.assign(as.S,{x:103,y:105,hp:64,maxHp:160});
    if(as.A)Object.assign(as.A,{id:26,x:63,y:86,moves:examples[26]});
    if(as.F)Object.assign(as.F,{id:132,x:94,y:123});
    if(as.E)Object.assign(as.E,plan.branch?{id:34,boss:true,x:148,y:106,moves:examples[34]}:{id:19,x:195,y:101});
    if(as.B)Object.assign(as.B,plan.branch?{id:132,x:124,y:87}:{id:27,x:223,y:113});
    if(as.C)Object.assign(as.C,{id:16,x:206,y:108});
  }
  function reset(s){s.id=132;s.imprint=null;s.checked=false;delete s.capCharge;delete s.kingGround;}
  function ground(as,t,api){if(as.S.id===34)nidokingArt.ground(as,t,api);}
  function copy(as,p,live,fx,plan,api){
    const s=as.S;if(s.checked||!alive(s))return;
    const legal=(plan.branch?[as.E,as.B,as.C]:[as.A,as.F]).filter(a=>alive(a)&&a!==s&&a.id!==132);
    const source=legal.sort((a,b)=>distance(s,a)-distance(s,b))[0];
    if(!source){s.checked=true;return;}
    if(p>=.49){
      const moves=source.imprint||source.moves||examples[source.id]||babyMoves(source.id);
      s.id=source.id;s.imprint={...moves,skill:source.learnedSkill===false?null:moves?.skill};s.checked=true;
    }
    if(!live)return;
    fx.push(()=>{
      if(p<.52){
        const u=phase(p,.10,.49),x=source.body[0]+(s.body[0]-source.body[0])*u,y=source.body[1]+(s.body[1]-source.body[1])*u-6*Math.sin(u*Math.PI);
        sheet(api,'sample',p/.52,x,y);
      }
      if(p>.26&&p<.85)sheet(api,'morph',phase(p,.26,.85),s.x,s.y);
    });
  }
  function apply(as,e,p,live,fx,plan,dt,api,play){
    const s=as.S,source=plan.branch?as.E:as.A;
    if(e.word==='开战拟态'){copy(as,p,live,fx,plan,api);return true;}
    if(e.word==='新波'){if(p>=.5)reset(s);return true;}
    if(e.word==='退场'){if(p>=.5)as[e.from].hidden=true;return true;}
    if(e.word==='幼宠入场'){if(p>=.5)Object.assign(source,{id:7,moves:examples[7],learnedSkill:false,hidden:false});return true;}
    const set=s.imprint,slot=e.word==='借用普攻'?'basic':e.word==='借用主动'?'skill':null;
    if(!slot||!set?.[slot]||!alive(s))return true;
    const targets=[as.E,as.B,as.C].filter(a=>alive(a)&&distance(s,a)<=set.reach);
    const target=targets.includes(as[e.to])?as[e.to]:targets.sort((a,b)=>distance(s,a)-distance(s,b))[0];
    if(!target&&set[slot]!=='震地')return true;
    const inherited={from:'S',to:target?.key,word:set[slot]};
    const inheritedPlan={...plan,mon:reviewRoster.find(m=>m.id===s.id),branch:set.branch,slot,beats:[[inherited]]};
    if(set.art)set.art().apply(as,inherited,p,live,fx,inheritedPlan,dt,api);
    else play(as,inherited,p,live,fx,inheritedPlan,dt,[inherited]);
    return true;
  }
  return {layout,apply,ground};
})();
