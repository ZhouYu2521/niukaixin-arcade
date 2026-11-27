// Count live nearby enemies when damage lands. A KO is credited just once,
// after shield absorption, and later attacks read the resulting attack level.
const gyaradosArt=(()=>{
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const phase=(p,a,b)=>clamp((p-a)/(b-a));
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const foes=t=>['E','B','C','D'].map(k=>t[k]).filter(alive);
  const crowded=(t,s)=>foes(t).filter(b=>dist(s,b)<=60).length>=2;
  function sheet(api,k,q,x,y,dir=1){
    const im=api.image('move-art/gyarados-'+k+'.png');if(!im.naturalWidth)return;
    const f=Math.round(25*clamp(q)),cols=im.naturalWidth/108,l=api.layers;l.save();l.translate(Math.round(x),Math.round(y));l.scale(dir,1);
    l.sprite(im,f%cols*108,Math.floor(f/cols)*98,108,98,-50,-52,108,98);l.restore();
  }
  function layout(t,plan){
    const {S,E,B,C}=t;for(const a of Object.values(t)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:104,y:114,face:1,menace:!plan.branch,moxie:!!plan.branch,attackLevel:0,focus:'E'});
    Object.assign(E,{x:148,y:103});if(B)Object.assign(B,{x:171,y:122});if(C)Object.assign(C,{x:194,y:93});
    if(!plan.branch&&plan.slot==='trait'){Object.assign(E,{x:140,y:108});Object.assign(B,{x:190,y:121});Object.assign(C,{id:16,x:214,y:98});}
    if(!plan.branch&&plan.slot==='skill'){S.x=76;Object.assign(E,{x:146,y:106});Object.assign(B,{x:199,y:127});Object.assign(C,{x:165,y:83});}
    if(!plan.branch&&plan.slot==='basic'){Object.assign(E,{x:142,y:104});Object.assign(B,{x:158,y:121});Object.assign(C,{x:75,y:117});}
    if(plan.branch&&plan.slot==='trait'){
      Object.assign(E,{x:135,y:100,hp:13});Object.assign(B,{x:146,y:127,hp:15});
      Object.assign(C,{x:153,y:113,hp:17});
      t.D={key:'D',id:56,x:209,y:118,hp:20,face:-1,frame:null,cleanHud:true,mark:''};
    }
    if(plan.branch&&plan.slot==='skill'){Object.assign(E,{x:144,y:103,hp:65});Object.assign(B,{x:155,y:120,hp:29});Object.assign(C,{x:191,y:97,hp:8});}
  }
  function status(t,time,api){
    const s=t.S,q=time%760/760;
    if(s.menace)sheet(api,crowded(t,s)?'feral':'brow',q,s.head[0]-4*s.face,s.head[1]-6,s.face);
    if(s.moxie){sheet(api,'crest'+(s.attackLevel||0),q,s.head[0]-5*s.face,s.head[1]-7,s.face);
      if(s.now>=s.levelAt&&s.now<s.levelAt+355)sheet(api,'raise',(s.now-s.levelAt)/355,s.head[0]-4*s.face,s.head[1]-6,s.face);}
    for(const a of foes(t))if(a.frostUntil>s.now)sheet(api,'chill',q,a.body[0],a.y-1);
  }
  function hit(t,source,target,raw,at){
    if(!alive(source)||!alive(target))return;
    const s=t.S,own=source===s;
    let n=own&&s.moxie?Math.round(raw*(1+.18*(s.attackLevel||0))):raw;
    if(target===s&&s.menace&&crowded(t,s))n*=.5;
    const block=Math.min(n,Math.max(0,target.shield||0));target.shield=(target.shield||0)-block;target.hp=Math.max(0,target.hp-n+block);
    if(target.hp===0){target.defeatedAt=at;
      if(own&&s.moxie&&['E','B','C','D'].includes(target.key)){const old=s.attackLevel||0;s.attackLevel=Math.min(3,old+1);if(s.attackLevel>old)s.levelAt=at;}}
  }
  function nativePose(s,f){s.frame=f;s.spriteOffsetX=-Math.round((moveAnchors[130][1][f][4]-2)*.45*s.face);}
  function bite(t,p,dt,live,fx,api,pounce){
    const s=t.S,range=pounce?65:55,b=pounce?foes(t).filter(e=>dist(s,e)<=range).sort((a,c)=>a.hp-c.hp||dist(s,a)-dist(s,c))[0]:t[s.focus];
    if(!alive(b)||dist(s,b)>range)return;
    const dir=Math.sign(b.x-s.x)||s.face,dx=b.x-35*dir-s.x,dy=b.y+13-s.y,d=Math.hypot(dx,dy),speed=pounce?.135:.077;
    const prep=pounce?110:42,walk=Math.min(d,Math.max(0,p*dt-prep)*speed);
    if(d){s.x+=dx/d*walk;s.y+=dy/d*walk;}s.face=dir;
    const age=p*dt-prep-d/speed,contact=pounce?138:112;
    if(live&&age<0){
      if(walk>0&&pounce){const u=walk/(d||1);nativePose(s,u<.23?4:u<.53?36:52);s.flying=6*Math.sin(u*Math.PI);}
      else if(walk>0)s.walk=walk;
      else nativePose(s,4);
      return;
    }
    if(age<0)return;
    if(age>=contact){
      const at=s.start+prep+d/speed+contact;hit(t,s,b,pounce?29:16,at);
      if(!pounce&&alive(b)&&!b.slowImmune&&b.canSlow!==false)b.frostUntil=at+1450;
    }
    if(live){nativePose(s,age<62?50:age<contact?52:age<contact+110?55:age<contact+205?52:0);
      if(age>=contact&&age<contact+240)fx.push(()=>{
        const focus=b.body||[b.x,b.y-8];sheet(api,pounce?'fang':'icefang',(age-contact)/240,...focus,dir);
      });}
  }
  function surf(t,p,dt,live,fx,api){
    const s=t.S,launch=.24,span=.55;
    if(live){nativePose(s,p<.13?4:p<.25?39:p<.54?36:0);
      if(p>=launch&&p<launch+span)fx.push(()=>{
        const u=phase(p,launch,launch+span);sheet(api,'wave',u,s.x+s.face*150*u,s.y-8,s.face);
      });}
    for(const b of foes(t)){
      const x=(b.x-s.x)*s.face,y=Math.abs(b.y-s.y);if(x<0||x>150||y>27.5)continue;
      const h=launch+span*x/150;if(p>=h)hit(t,s,b,18,s.start+dt*h);
      if(live&&p>=h&&p<h+.15)fx.push(()=>sheet(api,'impact',phase(p,h,h+.15),...(b.body||[b.x,b.y-8]),s.face));
    }
  }
  function tail(t,p,dt,live,fx,api){
    const s=t.S,h=.55;
    const chosen=foes(t).filter(b=>(b.x-s.x)*s.face>=0&&dist(s,b)<=70);
    if(!chosen.length)return;
    if(live){nativePose(s,p<.17?4:p<.32?20:p<.47?22:p<.63?21:p<.77?20:0);
      if(p>.30&&p<.80)fx.push(()=>sheet(api,'tail',phase(p,.30,.80),s.x+27*s.face,s.body[1],s.face));}
    for(const b of chosen){if(p>=h)hit(t,s,b,15,s.start+dt*h);
      if(live&&p>=h&&p<h+.20)fx.push(()=>sheet(api,'impact',phase(p,h,h+.20),...(b.body||[b.x,b.y-8])));}
  }
  function incoming(t,a,p,dt,live,fx,api,ranged){
    const s=t.S;if(!alive(a)||(!ranged&&dist(a,s)>42))return;
    const h=.49;const protectedAt=s.menace&&crowded(t,s);
    if(p>=h)hit(t,a,s,16,s.start+dt*h);
    if(!live)return;a.face=Math.sign(s.x-a.x)||-1;a.frame=p<.15?0:p<.37?4:p<.64?6:0;
    if(ranged&&p>=.22&&p<h)fx.push(()=>{
      const im=api.image('move-art/pidgeotto-gust.png');if(!im.naturalWidth)return;const u=phase(p,.22,h),f=Math.round(u*25),l=api.layers;
      l.save();l.translate(Math.round(a.head[0]+(s.body[0]-a.head[0])*u),Math.round(a.head[1]+(s.body[1]-a.head[1])*u));l.scale(a.face,1);
      l.sprite(im,f%5*80,Math.floor(f/5)*64,80,64,-40,-36,80,64);l.restore();});
    if(p>=h&&p<h+.21)fx.push(()=>sheet(api,protectedAt?'raise':'impact',phase(p,h,h+.21),...s.body));
  }
  function apply(t,event,p,live,fx,plan,dt,api){
    if(plan.mon.id!==130)return false;const s=t.S,a=t[event.from],group=plan.beats?.find(g=>g.includes(event))||[event];
    if(group[0]===event){s.start=s.now||0;s.now=s.start+p*dt;}
    switch(event.word){
      case '寒牙咬住':case '扑身咬碎':bite(t,p,dt,live,fx,api,event.word==='扑身咬碎');break;
      case '正面浪墙':surf(t,p,dt,live,fx,api);break;
      case '身前水尾':tail(t,p,dt,live,fx,api);break;
      case '敌方抓击':case '敌方远射':incoming(t,a,p,dt,live,fx,api,event.word==='敌方远射');break;
      case '合围':case '退出包围':case '寒牙下行走':case '末敌入阵':{
        const unit=event.word==='末敌入阵'?t.D:a;if(!alive(unit))break;
        const slow=clamp((unit.frostUntil||0)-s.start,0,dt*p);
        const base=({'合围':-42,'退出包围':42,'寒牙下行走':24,'末敌入阵':s.x+36-unit.x})[event.word];
        const walked=base*(dt*p-slow*.48)/dt;unit.x+=walked;unit.face=Math.sign(walked)||unit.face;
        if(live&&walked)unit.walk=Math.abs(walked);break;}
      case '队伍续选':{
        if(!alive(t[s.focus]))s.focus=foes(t).sort((a,b)=>dist(s,a)-dist(s,b))[0]?.key;break;}
      case '观阵':break;
      default:return false;
    }
    for(const e of Object.values(t))if(e.defeatedAt!==undefined&&s.now>=e.defeatedAt+190)e.hidden=true;
    return true;
  }
  return {layout,status,apply};
})();
