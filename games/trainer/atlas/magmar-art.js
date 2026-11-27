// The initial fire hit, lava ticks and burn ticks all carry their real owner.
// A KO gives the pit its victim's position at impact. Walking across a pit
// is tested continuously, even when a whole crossing fits between two frames.
const magmarArt=(()=>{
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const phase=(p,a,b)=>clamp((p-a)/(b-a));
  const alive=a=>a&&!a.hidden&&a.hp>0;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const foes=actors=>['E','B','C'].map(k=>actors[k]).filter(alive);
  function sheet(api,k,q,x,y,angle=0,sx=1){
    const im=api.image('move-art/magmar-'+k+'.png');if(!im.naturalWidth)return;
    const l=api.layers,f=Math.round(25*clamp(q)),cols=im.naturalWidth/144;l.save();l.translate(Math.round(x),Math.round(y));l.rotate(angle);l.scale(sx,1);
    l.sprite(im,f%cols*144,Math.floor(f/cols)*126,144,126,-62,-64,144,126);l.restore();
  }
  function layout(actors,plan){
    const {S,E,B,C}=actors;for(const a of Object.values(actors)){a.cleanHud=true;a.mark='';}
    Object.assign(S,{x:93,y:106,face:1,breath:!plan.branch,flameBody:!!plan.branch,focus:'E',pits:[],fireSeed:33});
    Object.assign(E,{x:165,y:107});if(B)Object.assign(B,{x:205,y:119});if(C)Object.assign(C,{x:263,y:104});
    if(!plan.branch&&plan.slot==='trait'){Object.assign(E,{hp:10});Object.assign(B,{x:222,y:115});}
    if(!plan.branch&&plan.slot==='skill'){Object.assign(E,{x:153,y:101});Object.assign(B,{x:181,y:118});Object.assign(C,{x:267,y:106});}
    if(plan.branch){S.x=117;Object.assign(E,{x:143,y:108});if(B)Object.assign(B,{x:168,y:115});if(C)Object.assign(C,{x:135,y:91});}
    if(plan.branch&&plan.slot==='trait'){Object.assign(B,{id:16,x:184,y:100});Object.assign(C,{x:114,y:128});}
  }
  function ground(actors,time,api){
    const s=actors.S,q=time%900/900;
    if(s.lava&&s.lava.start<=s.now&&s.now<s.lava.end)sheet(api,'lava',q,s.lava.x,s.lava.y);
    for(const pit of s.pits||[])if(pit.start<=s.now&&s.now<pit.end)sheet(api,'pit',q,pit.x,pit.y);
  }
  function status(actors,time,api){
    const s=actors.S,q=time%820/820;
    if(s.breath)sheet(api,'beak',q,s.head[0],s.head[1]);
    if(s.flameBody)sheet(api,'shell',q,s.body[0]-4*s.face,s.body[1]);
    if(s.now>=s.ignitedAt&&s.now<s.ignitedAt+205)sheet(api,'ignite',(s.now-s.ignitedAt)/205,...s.body);
    for(const b of Object.values(actors)){
      if(b.burnUntil>s.now&&alive(b))sheet(api,'burn',q,b.body[0]-3*b.face,b.body[1]+2);
      if(s.now>=b.fireAt&&s.now<b.fireAt+170&&b.body)sheet(api,'flare',(s.now-b.fireAt)/170,...b.body);
    }
  }
  const travelWords={'踏过窄口':-64,'移出熔岩':63,'进入熔岩':-67};
  function position(s,b,time){
    const path=s.paths?.[b.key];if(!path)return b;
    const u=phase(time,s.start,s.start+s.dt);return {x:path.x+path.dx*u,y:path.y};
  }
  function fireHit(s,b,n,at,source=s,fire=true){
    if(!alive(b))return;
    const blocked=Math.min(n,Math.max(0,b.shield||0));b.shield=(b.shield||0)-blocked;b.hp=Math.max(0,b.hp-n+blocked);
    b.fireAt=at;
    if(b.hp===0){
      b.deathAt=at;const location=position(s,b,at);
      if(source===s&&s.breath&&fire)s.pits.push({x:location.x,y:location.y,start:at,end:at+2500,inside:{}});
    }
  }
  function enqueueHit(s,b,n,at,source=s,fire=true){s.pending.push({kind:'hit',b,n,at,source,fire});}
  function beam(s,b,p,dt,live,fx,api){
    if(!alive(b)||dist(s,b)>125)return;const hit=.51;s.face=Math.sign(b.x-s.x)||1;
    if(p>=hit)enqueueHit(s,b,16,s.start+dt*hit);
    if(live){s.frame=p<.12?49:p<.27?51:p<.63?54:0;
      if(p>=.25&&p<.84)fx.push(()=>{const target=b.body||[b.x,b.y-8],dx=target[0]-s.head[0],dy=target[1]-s.head[1];
        sheet(api,'stream',phase(p,.25,.84),...s.head,Math.atan2(dy,dx),Math.hypot(dx,dy)/75);});}
  }
  function edges(a,ra,b,rb){
    const d=dist(a,b);if(!d||d>ra+rb||d<Math.abs(ra-rb))return [];
    const ux=(b.x-a.x)/d,uy=(b.y-a.y)/d,g=(ra*ra-rb*rb+d*d)/(2*d),h=Math.sqrt(Math.max(0,ra*ra-g*g));
    return [-1,1].map(i=>({x:a.x+ux*g-i*uy*h,y:a.y+uy*g+i*ux*h}));
  }
  function site(s,targets){
    const candidates=[...targets];for(let i=0;i<targets.length;i++){
      const a=targets[i],d=dist(s,a);
      if(d>150&&d<=204)candidates.push({x:s.x+150*(a.x-s.x)/d,y:s.y+150*(a.y-s.y)/d});
      candidates.push(...edges(s,150,a,54));for(const b of targets.slice(i+1))candidates.push({x:(a.x+b.x)/2,y:(a.y+b.y)/2},...edges(a,54,b,54));
    }
    if(targets.length)candidates.push({x:targets.reduce((n,a)=>n+a.x,0)/targets.length,y:targets.reduce((n,a)=>n+a.y,0)/targets.length});
    let best,count=0,scatter=Infinity;
    for(const pos of candidates){if(dist(s,pos)>150.000001)continue;
      const hit=targets.filter(a=>dist(pos,a)<=54.000001);if(!hit.length)continue;
      const sum=hit.reduce((n,a)=>n+dist(pos,a)**2,0);if(hit.length>count||hit.length===count&&sum<scatter){best=pos;count=hit.length;scatter=sum;}}
    return best;
  }
  function lava(actors,p,dt,live,fx,api){
    const s=actors.S,pos=site(s,foes(actors).map(a=>position(s,a,s.start)));if(!pos)return;const hit=.58;
    if(p>=hit){const at=s.start+dt*hit;s.pending.push({kind:'place',at,zone:{x:pos.x,y:pos.y,start:at,end:at+3000,next:at}});}
    if(live){s.face=Math.sign(pos.x-s.x)||s.face;s.frame=p<.16?36:p<.32?39:p<.52?43:0;
      if(p>=.25&&p<hit)fx.push(()=>{const u=phase(p,.25,hit);sheet(api,'glob',u,s.head[0]+(pos.x-s.head[0])*u,s.head[1]+(pos.y-s.head[1])*u-17*Math.sin(Math.PI*u));});}
  }
  function touch(s,b,pit,lo,hi){
    if(hi<lo)return null;
    const old=position(s,b,lo),next=position(s,b,hi),ux=old.x-pit.x,uy=old.y-pit.y;
    const dx=next.x-old.x,dy=next.y-old.y,offset=ux*ux+uy*uy-35*35;
    if(offset<=0)return lo;
    const v=dx*dx+dy*dy;if(!v)return null;const dot=ux*dx+uy*dy,disc=dot*dot-v*offset;if(disc<0)return null;
    const u=(-dot-Math.sqrt(disc))/v;return u>=0&&u<=1?lo+(hi-lo)*u:null;
  }
  function settle(actors){
    const s=actors.S,events=s.pending,registered=new Set();
    const queue=e=>{if(e.at<=s.now)events.push(e);};
    function queueLava(field){if(field&&field.next<field.end)queue({kind:'lava',at:field.next,field});}
    function queueBurn(b){if(alive(b)&&b.fireTick<b.burnUntil)queue({kind:'burn',at:b.fireTick,b,owner:b.burnOwner});}
    function queuePits(){
      for(const pit of s.pits){
        if(registered.has(pit))continue;registered.add(pit);
        const lo=Math.max(s.start,pit.start),hi=Math.min(s.now,pit.end);
        for(const b of foes(actors))if(!pit.inside[b.key]){
          const at=touch(s,b,pit,lo,hi);
          if(at!==null&&at<pit.end)queue({kind:'pit',at,b,pit});
        }
      }
    }
    queueLava(s.lava);for(const e of foes(actors))queueBurn(e);queuePits();
    while(events.length){
      events.sort((a,b)=>a.at-b.at);const e=events.shift();
      if(e.kind==='hit'){
        if(alive(e.source))fireHit(s,e.b,e.n,e.at,e.source,e.fire);
      }else if(e.kind==='ignite'){
        if(alive(s)&&alive(e.b)){
          s.fireSeed=((s.fireSeed??33)*16807)%2147483647;
          if(s.fireSeed%100<30&&!e.b.burnImmune&&e.b.canBurn!==false){
            e.b.burnOwner=s.key;e.b.burnUntil=e.at+2700;e.b.fireTick=e.at+760;s.ignitedAt=e.at;queueBurn(e.b);
          }
        }
      }else if(e.kind==='place'){
        if(alive(s)){s.lava=e.zone;queueLava(e.zone);}
      }else if(e.kind==='lava'){
        const field=e.field;if(s.lava!==field||field.next!==e.at)continue;
        for(const b of foes(actors))if(dist(position(s,b,e.at),field)<=54.000001)fireHit(s,b,8,e.at);
        field.next+=660;queueLava(field);
      }else if(e.kind==='burn'){
        const b=e.b;if(!alive(b)||b.fireTick!==e.at||b.burnOwner!==e.owner||e.at>=b.burnUntil)continue;
        fireHit(s,b,5,e.at,e.owner===s.key?s:null);b.fireTick+=760;queueBurn(b);
      }else if(e.kind==='pit'&&alive(e.b)){
        fireHit(s,e.b,7,e.at);
      }
      queuePits();
    }
    for(const pit of s.pits)for(const b of foes(actors))pit.inside[b.key]=dist(position(s,b,s.now),pit)<=35.000001;
    s.pits=s.pits.filter(r=>s.now<r.end);
    if(s.lava&&s.now>=s.lava.end)delete s.lava;
    for(const b of Object.values(actors))if(b.deathAt!==undefined&&s.now>=b.deathAt+210)b.hidden=true;
  }
  function close(actors,p,dt,live,fx,api,splash){
    const s=actors.S,b=actors[s.focus];if(!alive(b)||dist(s,b)>50)return;
    const dx=b.x-s.x,dy=b.y-s.y,range=Math.hypot(dx,dy),ux=dx/(range||1),uy=dy/(range||1),need=Math.max(0,range-22);
    const walked=Math.min(need,dt*p*.075);s.x+=ux*walked;s.y+=uy*walked;s.face=Math.sign(dx)||s.face;
    const age=dt*p-need/.075;if(age<0){if(live)s.walk=walked;return;}
    const q=clamp(age/680),hits=splash?[.44]:[.32,.69];
    const behind=splash?foes(actors).filter(e=>e!==b&&dist(e,b)<=40&&(e.x-b.x)*ux+(e.y-b.y)*uy>0):[];
    for(const h of hits)if(q>=h)enqueueHit(s,b,splash?20:10,s.start+need/.075+680*h);
    if(splash)for(const e of behind){
      const h=.44+.26*dist(b,e)/40,at=s.start+need/.075+680*h;
      if(q>=h)enqueueHit(s,e,8,at);
      if(live&&q>=.44&&q<h)fx.push(()=>{
        const u=phase(q,.44,h),src=b.body||[b.x,b.y-8],target=e.body||[e.x,e.y-8],ex=target[0]-src[0],ey=target[1]-src[1];
        sheet(api,'embers',u,src[0]+ex*u,src[1]+ey*u,Math.atan2(ey,ex));
      });
    }
    if(live){const next=hits.find(h=>q<h+.15);s.frame=next===undefined?0:q<next-.14?49:q<next?51:next>.60?56:54;
      if(next!==undefined&&q>=next-.19)fx.push(()=>sheet(api,'fist',q,...s.hand));}
  }
  function incoming(actors,a,p,dt,live,fx,api,melee,basic){
    const s=actors.S;if(!alive(a)||(melee&&dist(s,a)>34))return;
    const hit=.53,at=s.start+dt*hit;
    if(p>=hit){
      enqueueHit(s,s,11,at,a,false);
      if(melee&&basic&&s.flameBody)s.pending.push({kind:'ignite',b:a,at});
    }
    if(live){a.face=Math.sign(s.x-a.x)||1;a.frame=p<.16?0:p<.35?4:p<.67?6:0;
      if(!melee&&p>=.22&&p<hit)fx.push(()=>{const im=api.image('move-art/pidgeotto-gust.png');if(!im.naturalWidth)return;
        const l=api.layers,u=phase(p,.22,hit),f=Math.round(u*25);l.save();l.translate(Math.round(a.head[0]+(s.body[0]-a.head[0])*u),Math.round(a.head[1]+(s.body[1]-a.head[1])*u));l.scale(a.face,1);l.sprite(im,f%5*80,Math.floor(f/5)*64,80,64,-40,-36,80,64);l.restore();});
    }
  }
  function apply(actors,event,p,live,fx,plan,dt,api){
    if(plan.mon.id!==126)return false;
    const s=actors.S,a=actors[event.from],group=plan.beats?.find(g=>g.includes(event))||[event];s.pits??=[];
    if(group[0]===event){s.start=s.now||0;s.now=s.start+p*dt;s.dt=dt;s.paths={};s.pending=[];
      for(const ev of group)if(travelWords[ev.word]){const e=actors[ev.from];s.paths[e.key]={x:e.x,y:e.y,dx:travelWords[ev.word]};}}
    if(travelWords[event.word]){
      const path=s.paths[a.key];a.x=path.x+path.dx*p;a.face=Math.sign(path.dx);if(live)a.walk=Math.abs(path.dx)*p;
    }else switch(event.word){
      case '窄口喙火':beam(s,actors[s.focus],p,dt,live,fx,api);break;
      case '投放熔岩':lava(actors,p,dt,live,fx,api);break;
      case '熔壳连掌':case '灼拳散星':close(actors,p,dt,live,fx,api,event.word==='灼拳散星');break;
      case '近身普攻':case '远程普攻':case '近身招式':incoming(actors,a,p,dt,live,fx,api,event.word!=='远程普攻',event.word!=='近身招式');break;
      case '候位':break;
      default:return false;
    }
    if(group.at(-1)===event)settle(actors);return true;
  }
  return {layout,ground,status,apply};
})();
