// Drain uses body HP actually removed after shields. A range scan chooses a
// ranged enemy at each attack, independent of the example's scripted target.
const golbatArt=(()=>{
  const phase=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  const mix=(a,b,q)=>a+(b-a)*q;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const enemies=actors=>['E','B','C','D'].map(k=>actors[k]).filter(a=>a&&a.hp>0&&!a.hidden);
  function sheet(api,name,t,x,y,dir=1){
    const im=api.image('move-art/golbat-'+name+'.png');if(!im.naturalWidth)return;
    const i=Math.round(25*phase(t,0,1)),layers=api.layers;
    layers.save();layers.translate(Math.round(x),Math.round(y));layers.scale(dir,1);
    layers.sprite(im,i%5*96,Math.floor(i/5)*72,96,72,-48,-42,96,72);layers.restore();
  }
  function layout(actors,plan){
    const {S,E,B,C}=actors;
    for(const a of Object.values(actors)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:119,y:106,face:1});Object.assign(E,{x:154,y:106,face:-1});
    if(!plan.branch){
      S.drinker=true;S.hp=plan.slot==='skill'?52:45;
      if(plan.slot==='trait')E.hp=22;
      if(plan.slot==='skill')E.hp=32;
    }else{
      Object.assign(S,{x:66,y:105,echoHunter:true});
      Object.assign(E,{id:25,x:139,y:113,ranged:true});Object.assign(B,{id:16,x:203,y:90,ranged:true});
      Object.assign(C,{x:217,y:118,ranged:false});
      actors.D={key:'D',id:37,x:256,y:102,hp:100,face:-1,mark:'',ranged:true,cleanHud:true};
    }
  }
  function status(actors,time,api){
    const s=actors.S,cycle=time%800/800;
    if(s.drinker)sheet(api,'fangseal',cycle,s.head[0]+s.face,s.head[1]+2,s.face);
    if(s.echoHunter)sheet(api,'ear',cycle,s.body[0]+3*s.face,s.bounds[1]+4,s.face);
    for(const b of enemies(actors))if(b.batConfusion)
      sheet(api,'confused',cycle,b.body[0],b.bounds[1]-2);
  }
  function choose(actors,range,fallback){
    const s=actors.S,available=enemies(actors).filter(a=>dist(s,a)<=range);
    const shooters=available.filter(a=>a.ranged).sort((a,b)=>dist(s,b)-dist(s,a));
    return shooters[0]||(available.includes(fallback)?fallback:available.sort((a,b)=>dist(s,a)-dist(s,b))[0]);
  }
  function absorb(a,b,p,live,fx,api,bite){
    if(b.hp<=0||b.hidden||dist(a,b)>(bite?45:55))return;
    const hit=bite?.56:.50,dir=Math.sign(b.x-a.x)||1,start=a.x;
    const progress=phase(p,.02,.30);
    a.x=mix(start,b.x-dir*22,progress);a.y=mix(a.y,b.y,progress);a.face=dir;
    const raw=bite?24:16;
    const shield=Math.max(0,b.shield||0),blocked=Math.min(shield,raw);
    const lost=Math.min(b.hp,raw-blocked);
    const missing=Math.max(0,100-a.hp),gain=Math.min(missing,Math.round(lost*(bite?.75:.50)));
    if(p>=hit){
      if(blocked)b.shield=shield-blocked;
      b.hp-=lost;a.hp+=gain;if(b.hp===0&&p>=hit+.19)b.hidden=true;
    }
    if(!live)return;
    if(progress<1&&Math.abs(a.x-start)>2){a.walk=Math.abs(a.x-start);return;}
    a.frame=p<.24?4:p<hit-.10?(bite?49:20):p<hit+.07?(bite?51:21):p<.81?(bite?52:22):0;
    if(a.frame===21||a.frame===22)a.x-=dir*8;
    if(a.frame>=51&&a.frame<=52)a.x-=dir*4;
    if(p>=hit&&p<hit+.33)fx.push(()=>{
      const t=phase(p,hit,hit+.33);
      const bx=b.hidden?b.x:b.body[0],by=b.hidden?b.y-8:b.body[1];
      if(t<.76)sheet(api,bite?'bite':'hit',.12+.88*t/.76,bx-4*dir,by,dir);
      if(gain>0){
        sheet(api,'blood',t,mix(bx,a.body[0],t),mix(by,a.body[1],t)-4*Math.sin(Math.PI*t),-dir);
        sheet(api,'heal',.15+.85*t,a.body[0],a.body[1]);
      }
    });
  }
  function echoShot(actors,p,live,fx,api,sonic,fallback){
    const s=actors.S,range=sonic?150:155,b=choose(actors,range,fallback);
    if(!b)return;
    const start=.28,hit=.66,dir=Math.sign(b.x-s.x)||1;
    if(p>=hit){
      if(sonic){b.batConfusion=true;s.confusedKey=b.key;}
      else b.hp=Math.max(0,b.hp-15);
    }
    if(!live)return;
    s.face=dir;s.frame=p<.12?8:p<start?9:p<.48?11:0;
    if(p>=start&&p<hit)fx.push(()=>{
      const q=phase(p,start,hit);
      sheet(api,sonic?'sonic':'blade',q,mix(s.head[0],b.body[0],q),mix(s.head[1],b.body[1],q),dir);
    });
    if(p>=hit&&p<.91)fx.push(()=>sheet(api,sonic?'sonic':'hit',phase(p,hit,.91),b.body[0],b.body[1],dir));
  }
  function volley(a,b,p,live,fx,api){
    // A short opening shows which combatants use ranged attacks.
    const first=a.key==='E',start=first?.12:.38,hit=start+.34,dir=Math.sign(b.x-a.x)||1;
    if(p>=hit)b.hp=Math.max(0,b.hp-5);
    if(!live)return;
    a.face=dir;a.frame=p<start?8:p<hit?10:0;
    if(p>=start&&p<hit)fx.push(()=>{
      const t=phase(p,start,hit);
      if(first){
        const im=api.image('move-art/pidgeotto-volt.png');if(!im.naturalWidth)return;
        const f=Math.round(25*t),layers=api.layers;
        layers.save();layers.translate(Math.round(mix(a.head[0],b.body[0],t)),Math.round(mix(a.head[1],b.body[1],t)));layers.scale(dir,1);
        layers.sprite(im,f%5*80,Math.floor(f/5)*64,80,64,-40,-36,80,64);layers.restore();
      }else sheet(api,'blade',t,mix(a.head[0],b.body[0],t),mix(a.head[1],b.body[1],t),dir);
    });
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    if(plan.mon.id!==42)return false;
    const {from,to,word}=event,a=actors[from],b=actors[to];
    switch(word){
      case '守位':return true;
      case '翼拍':case '吸取生命':absorb(a,b,p,live,fx,api,word==='吸取生命');return true;
      case '远攻':volley(a,b,p,live,fx,api);return true;
      case '风刃':case '超音波':echoShot(actors,p,live,fx,api,word==='超音波',b);return true;
      case '离界':{
        const old=a.x;a.x=mix(old,237,p);a.y=mix(a.y,87,p);a.face=1;if(live)a.walk=Math.abs(a.x-old);return true;
      }
      case '回声消退':case '清':{
        // The follow-up belongs to the actual hit, even if priority selected
        // someone other than the example's nominal target.
        const actual=actors[actors.S.confusedKey];
        if(actual&&p>=.47){actual.batConfusion=false;actors.S.confusedKey=null;}
        return true;
      }
    }
    return false;
  }
  return {layout,status,apply};
})();
