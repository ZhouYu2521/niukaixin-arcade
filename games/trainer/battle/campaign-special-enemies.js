// The encounter clock uses ten units per second. Cast clocks pause under control,
// while released projectiles and damage over time use elapsed battlefield time.
export function specialEnemies(foes,team,api){
 const types=['Stinger Bat','Hell Warden','Star Priestess','Firebreather'];
 const actors=foes.filter(u=>types.includes(u.id)).map(u=>({u,time:0,ready:u.id==='Stinger Bat'?0:u.id==='Firebreather'?50:30,count:0}));
 const flights=[],dots=new Map();
 let last=0;
 const standing=u=>u.hp>0&&!u.entering&&!u.statue&&!u.meltUntil;
 const targets=u=>team.filter(v=>standing(v)&&(!api.allowed||api.allowed(u,v)));
 const pos=api.position;
 function dot(u,v,label,fraction,end,clock,fixed){
   const key=label==='针毒'?'poison':'burn';
   const states=dots.get(v)??{};
   if(api.cleanse?.(v,clock,key)){delete states[key];if(key==='poison')delete v.needlePoison;return}
   const prior=states[key];
   if(key==='poison')v.needlePoison=true;
   states[key]={fixed:fixed??prior?.fixed,u:key==='burn'&&prior?prior.u:u,label,fraction,end,next:prior?.next??clock+10};
   dots.set(v,states);
 }
 function tick(clock){
   if(!actors.length)return;
   const dt=clock-last;last=clock;
   for(const s of actors){
     const {u}=s;
     if(u.id==='Hell Warden'&&u.hp<=0&&u.deathElapsed>=250&&!s.exploded){
       s.exploded=true;api.explosionStarted?.(u,clock);
       flights.push({kind:'explosion',u,start:clock,point:pos(u),hit:new Set()});
     }
     if(!standing(u)||u.stunUntil>clock||u.sleepUntil>clock||u.flinchUntil>clock)continue;
     const list=targets(u).sort((a,b)=>
       Number(a.equipmentMount?.kind==='tower')-Number(b.equipmentMount?.kind==='tower')||api.distance(u,a)-api.distance(u,b));
     if(u.id==='Star Priestess'&&!team.some(standing)){
       s.cast=null;u.campaignCasting=false;continue;
     }
     s.time+=dt;
     const a=list[0];
     if(s.cast){
       const age=s.time-s.start;
       if(u.id==='Stinger Bat'&&age>=2.4&&!s.released){
         s.released=true;
         if(list.includes(s.cast)){
           const from=pos(u),aim=pos(s.cast),dx=aim.x-from.x,dy=aim.y-from.y;
           const distance=Math.hypot(dx/2.5,dy)||1;
           flights.push({kind:'needle',u,target:s.cast,from,dx:dx/distance,dy:dy/distance,start:clock});
           s.count++;s.ready=s.time+15;
         }
       }
       if(u.id==='Hell Warden'&&age>=3.2&&!s.released){s.released=true;s.darkUntil=clock+8}
       if(u.id==='Star Priestess'){
         while(s.shots<8&&age+1e-7>=(s.shots+1)*3.75){
           const point=api.hammerPoint((s.shots+s.bank)%2);
           s.shots++;flights.push({kind:'hammer',u,point,start:clock});
         }
       }
       if(u.id==='Firebreather'&&age>=2.4&&!s.released){
         s.released=true;
         for(const v of s.cast)if(standing(v)&&api.distance(u,v)<=55&&(pos(v).x-pos(u).x)*s.face>=-5)
           api.damage(u,v,.7,'强化吐息',clock);
       }
       if(age+1e-7>=s.duration){s.cast=null;u.campaignCasting=false}
       continue;
     }
     if(s.time+1e-7<s.ready||u.performingAction)continue;
     if(u.id==='Stinger Bat'){
       if(!a||s.count>=2||api.distance(u,a)>70)continue;
       s.cast=a;s.duration=api.attackDuration(u);api.signal(u,'毒针','attack');
     }else if(u.id==='Hell Warden'){
       s.cast=true;s.duration=5.6;s.ready=s.time+60;api.signal(u,'熄灯');
     }else if(u.id==='Star Priestess'){
       if(!a)continue;
       s.cast=true;s.duration=30;s.ready=s.time+50;s.shots=0;s.bank=Math.random()<.5?0:1;api.signal(u,'锤雨');
     }else{
       if(!a||api.distance(u,a)>55||u.next>clock)continue;
       s.face=Math.sign(pos(a).x-pos(u).x)||-1;
       s.cast=list.filter(v=>api.distance(u,v)<=55&&(pos(v).x-pos(u).x)*s.face>=-5).slice(0,2);
       s.duration=api.attackDuration(u,'attack2');s.ready=s.time+50;u.next=clock+u.delay;
       api.signal(u,'强化吐息');flights.push({kind:'fire',u,start:clock,point:pos(u),face:s.face});
     }
     api.enemySkill?.(u,clock);
     s.start=s.time;s.released=false;u.campaignCasting=u.id!=='Stinger Bat';
   }
   for(let i=flights.length-1;i>=0;i--){
     const f=flights[i],age=clock-f.start;
     let done=false;
     if(f.kind==='needle'){
       const v=f.target,p=pos(v),dist=31*age;
       const x=f.from.x+f.dx*dist,y=f.from.y+f.dy*dist;
       if(standing(v)&&Math.abs(p.x-x)<=22&&Math.abs(p.y-y)<=18){dot(f.u,v,'针毒',.35,clock+30,clock);done=true}
       if(age>=14)done=true;
     }else if(f.kind==='hammer'){
       const {x,y}=f.point,height=45+(y-45)*Math.max(0,Math.min(1,(age-4)/6.5));
       api.sprite?.(f,'hammer',x,height,age<4?Math.min(1,Math.floor(age/2)):age<10.5?2:Math.min(6,3+Math.floor((age-10.5)/.7)));
       if(!f.hit&&age>=4&&age<=10.5){
         const v=team.find(v=>standing(v)&&api.hammerContact(v,x,height));
         if(v){f.hit=true;api.damage(f.u,v,.9,'锤雨',clock)}
       }
       done=age>=13.3;
     }else if(f.kind==='explosion'){
       for(const v of team.filter(standing)){
         if(f.hit.has(v)||!api.explosionContact(f.u,v))continue;
         f.hit.add(v);
         dot(f.u,v,'灼烧',0,clock+40,clock,api.nativeDamage(f.u,v,8));
         api.damage(f.u,v,1,'守卫自爆',clock,api.nativeDamage(f.u,v,75));
       }
       done=age>=4.2;
     }else{
       api.sprite?.(f,'fire',f.point.x+32*f.face,f.point.y-18,Math.min(6,Math.floor(age/1.2)));
       done=age>=8.4;
     }
     if(done){f.el?.remove();flights.splice(i,1)}
   }
   for(const [v,states] of dots){
     for(const [k,d] of Object.entries(states)){
       if(standing(v)&&clock>=d.next&&d.next<=d.end){d.next+=10;if(k==='poison')v.poisonTickAt=clock*100;api.damage(d.u,v,d.fraction,d.label,clock,d.fixed)}
       if(!standing(v)||clock>=states[k]?.end){delete states[k];if(k==='poison')delete v.needlePoison}
     }
     if(!Object.keys(states).length)dots.delete(v);
   }
   const dark=actors.filter(s=>s.darkUntil>clock&&standing(s.u));
   for(const v of team)v.campaignBlackout=dark.some(s=>!api.allowed||api.allowed(s.u,v));
   api.blackout?.(dark.length>0);
 }
 function after(h,damage){
   if(h.actor.id==='Firebreather'&&damage>0)dot(h.actor,h.target,'灼烧',.4,h.clock+40,h.clock);
 }
 function close(){for(const f of flights)f.el?.remove();for(const v of team){delete v.campaignBlackout;delete v.needlePoison};api.blackout?.(false)}
 return {tick,after,close,pending:()=>flights.some(f=>f.kind==='explosion'||f.kind==='hammer'&&!f.hit)};
}
