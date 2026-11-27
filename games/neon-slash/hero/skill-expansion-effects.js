import{NEW_SKILLS,expansionState,NINE_HITS,PETAL_HITS,DRAIN_TICKS,clamp}from'./skill-expansion.js?v=20261022-burst-4';
const PINK={shade:'#75266b',body:'#d54d9d',light:'#ff92ce',edge:'#fff1fa'},TEAL={shade:'#124575',body:'#268fb9',light:'#7bffe1',edge:'#efffff'};
function curvePoints(from,to,bend,phase=0){return Array.from({length:25},(_,i)=>{let u=i/24;return[from.x+(to.x-from.x)*u,from.y+(to.y-from.y)*u+Math.sin(u*Math.PI)*bend+Math.sin(u*Math.PI*4+phase)*9*Math.sin(u*Math.PI)];});}
function petal(ctx,x,y,angle,size,h,alpha=1){ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha*=alpha;ctx.beginPath();ctx.moveTo(-size,0);ctx.bezierCurveTo(-size*.5,-size*.8,size*.7,-size*.7,size,0);ctx.bezierCurveTo(size*.3,size*.7,-size*.5,size*.7,-size,0);ctx.fillStyle=PINK.body;ctx.shadowColor=PINK.light;ctx.shadowBlur=10;ctx.fill();h.line(ctx,[[-size*.7,0],[size*.8,0]],PINK.edge,3,.8);ctx.restore();}
export function drawExpansionEffects(ctx,id,t,a,opts,h){
 if(!NEW_SKILLS[id])return;const s=opts.state??expansionState(id,t,opts),target={x:s.targetX,y:s.targetY-430},front=opts.layer==='front',hit=opts.hitTarget!==false;
 if(id==='dash'){
  if(t>.08&&t<.6&&!front){const u=clamp((.6-t)/.22),x=a.pose.x;h.wake(ctx,x,-470,0,Math.min(1200,x+160),200,u);for(let i=0;i<5;i++)h.shard(ctx,x-150-i*160,-300-i%3*135,0,160+i*20,3,h.BLUE.light,u*.5);}
  if(front&&t>.08&&t<.38){h.crescent(ctx,a.pose.x+220,-480,260,28,0,.35);h.glow(ctx,a.pose.x,-20,250,45,h.BLUE.light,.25);}return;
 }
 if(id==='heavyStrike'&&front){h.swordTrail(ctx,id,t,.35,h.BLUE);const p=h.anchor(id,.35).blade;if(hit)h.impact(ctx,p.grip.x+(p.tip.x-p.grip.x)*.8,p.grip.y+(p.tip.y-p.grip.y)*.8,t-.35,{size:460,angle:.4});if(hit)h.impact(ctx,s.targetX,0,t-.55,{size:380,ground:true});return;}
 if(id==='soulGrip'){
  if(!hit)return;
  if(t>=.3&&t<1.45){const alpha=clamp((t-.3)/.15)*clamp((1.45-t)/.25);if(!front){for(let i=0;i<3;i++)h.line(ctx,curvePoints(a.palm,target,(i-1)*140,t*8+i),TEAL.light,8-i*2,alpha*(.5-i*.1),12);}else{h.charge(ctx,a.palm.x,a.palm.y,t,alpha,TEAL);for(let i=0;i<12;i++){let u=(t*1.8+i/12)%1;h.shard(ctx,target.x+(a.palm.x-target.x)*u,target.y+(a.palm.y-target.y)*u+Math.sin(u*Math.PI)*70,Math.atan2(a.palm.y-target.y,a.palm.x-target.x),35,5,TEAL.edge,alpha*Math.sin(u*Math.PI));}h.glow(ctx,target.x,target.y,180,300,TEAL.light,.18*alpha);}}
  if(front&&s.markRemaining>0){const x=s.targetX,y=s.targetY-820,pulse=.75+.25*Math.sin(t*5);h.poly(ctx,[[x,y-70],[x+42,y],[x,y+70],[x-42,y]],TEAL.body,.45,15);h.line(ctx,[[x,y-70],[x+42,y],[x,y+70],[x-42,y],[x,y-70]],TEAL.light,5,pulse,9);h.line(ctx,[[x-15,y-20],[x+15,y-20],[x+15,y+15],[x,y+35],[x-15,y+15],[x-15,y-20]],TEAL.edge,4,pulse);}
  return;
 }
 if(id==='sakuraSlash'){
  if(front)h.swordTrail(ctx,id,t,.45,PINK);if(!hit)return;
  const blade=h.anchor(id,.45).blade,origin={x:blade.grip.x+(blade.tip.x-blade.grip.x)*.65,y:blade.grip.y+(blade.tip.y-blade.grip.y)*.65};
  if(front)h.impact(ctx,target.x,target.y,t-.45,{size:240,palette:PINK});
  for(let i=0;i<PETAL_HITS.length;i++){let hitAt=PETAL_HITS[i],born=.45+i*.025,age=t-born;if(age<0)continue;const hover={x:origin.x+(i-2.5)*90,y:origin.y-280-(i%3)*70},depart=hitAt-.32;let x,y;
   if(t<depart){let u=clamp(age/.42),ease=1-Math.pow(1-u,3);x=origin.x+(hover.x-origin.x)*ease+Math.sin(t*4+i)*15;y=origin.y+(hover.y-origin.y)*ease;}
   else{let u=clamp((t-depart)/.32);x=hover.x+(target.x-hover.x)*u;y=hover.y+(target.y-hover.y)*u-Math.sin(u*Math.PI)*60;}
   if(front&&t<hitAt){if(t>=depart)h.line(ctx,[[x-50,y-20],[x,y]],PINK.light,5,.5,8);petal(ctx,x,y,t*2+i,36,h);}if(front)h.impact(ctx,target.x,target.y,t-hitAt,{size:120,palette:PINK,angle:(i%2?1:-1)*.7});
  }return;
 }
 if(id==='nineSlash'&&front){
  for(let i=0;i<9;i++){let age=t-NINE_HITS[i];if(age<0||age>.24)continue;const angle=i===8?-.4:(i%2?-.75:.75),r=i===8?680:340,fade=1-age/.24,x=target.x+(i%3-1)*65,y=target.y+(i%3-1)*90;h.crescent(ctx,x,y,r,i===8?110:55,angle,fade,i===8?PINK:h.BLUE);if(hit)h.impact(ctx,x,y,age,{size:i===8?450:190,palette:i===8?PINK:h.BLUE,angle});}
  if(t>.2&&t<.45)h.impact(ctx,0,-500,t-.2,{size:260});return;
 }
 if(id==='siphonSlash'){
  const blade=a.blade,p={x:blade.grip.x+(blade.tip.x-blade.grip.x)*.72,y:blade.grip.y+(blade.tip.y-blade.grip.y)*.72};
  if(front)h.swordTrail(ctx,id,t,.7,TEAL);if(!hit)return;
  if(front)h.impact(ctx,p.x,p.y,t-.7,{size:250,palette:TEAL,angle:0});
  if(s.held){if(!front){h.glow(ctx,p.x,p.y,210,320,TEAL.light,.22);h.line(ctx,[[blade.grip.x,blade.grip.y],[p.x,p.y]],TEAL.light,20,.3,18);}else{
   for(let i=0;i<10;i++){let u=(t*1.1+i/10)%1,from={x:p.x,y:p.y},to=a.core,pts=curvePoints(from,to,-90);const index=Math.min(23,Math.floor(u*24)),q=pts[index];h.shard(ctx,q[0],q[1],Math.atan2(to.y-from.y,to.x-from.x),30,5,TEAL.light,Math.sin(u*Math.PI));}
   for(let time of DRAIN_TICKS){const age=t-time;if(age>=0&&age<.25){h.impact(ctx,p.x,p.y,age,{size:130,palette:TEAL});h.glow(ctx,a.core.x,a.core.y,160,210,TEAL.light,(1-age/.25)*.35);}}
  }}if(front&&t>=3.65)h.impact(ctx,s.targetX,0,t-4.05,{size:300,palette:TEAL,ground:true});
 }
}
