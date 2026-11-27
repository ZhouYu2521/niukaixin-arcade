import{drawExpansionEffects}from'./skill-expansion-effects.js?v=20261022-hit-030';
import{NEW_SKILLS}from'./skill-expansion.js?v=20261022-hit-030';
import {SKILLS,skillAnchors} from './skill-library.js?v=20261022-hit-030';

// All geometry uses original rig pixels. The luminous edge is deliberately narrow:
// solid cel shapes remain readable when the stage is displayed at game scale.
const suppressedContactFx=new WeakSet();
const TAU=Math.PI*2, clamp=x=>Math.max(0,Math.min(1,x));
const BLUE={shade:'#1052c0',body:'#168eea',light:'#39e6ff',edge:'#e5ffff'};
const VIOLET={shade:'#5924b5',body:'#9a4ce8',light:'#ee83ff',edge:'#fff0ff'};
const noise=i=>{let v=Math.sin(i*127.1+39.7)*43758.5453;return v-Math.floor(v);};
function path(ctx,points){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();}
function poly(ctx,points,color,alpha=1,glow=0){if(alpha<=0)return;ctx.save();ctx.globalAlpha*=alpha;ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=glow;path(ctx,points);ctx.fill();ctx.restore();}
function line(ctx,points,color,width=5,alpha=1,glow=0){if(alpha<=0||points.length<2)return;ctx.save();ctx.globalAlpha*=alpha;ctx.strokeStyle=color;ctx.shadowColor=color;ctx.shadowBlur=glow;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.restore();}
function glow(ctx,x,y,rx,ry,color,alpha=.4){if(alpha<=0)return;ctx.save();ctx.globalAlpha*=alpha;ctx.translate(x,y);ctx.scale(1,ry/rx);let g=ctx.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,color);g.addColorStop(.35,color+'85');g.addColorStop(1,color+'00');ctx.fillStyle=g;ctx.fillRect(-rx,-rx,rx*2,rx*2);ctx.restore();}
function shard(ctx,x,y,angle,length,width,color,alpha=1){ctx.save();ctx.translate(x,y);ctx.rotate(angle);poly(ctx,[[-length*.4,0],[0,-width],[length*.6,0],[0,width]],color,alpha,8);ctx.restore();}
function arc(ctx,x,y,rx,ry,start,end,color,width,alpha=1){let pts=[];for(let i=0;i<=28;i++){let a=start+(end-start)*i/28;pts.push([x+Math.cos(a)*rx,y+Math.sin(a)*ry]);}line(ctx,pts,color,width,alpha,8);}

// Curved, filled ribbon with pointed ends, a blue shadow and a white leading edge.
function crescent(ctx,x,y,r,width,angle=0,alpha=1,palette=BLUE){
 if(alpha<=0||r<=0)return;ctx.save();ctx.translate(x,y);ctx.rotate(angle);
 const rim=[],inside=[];for(let i=0;i<=32;i++){let u=i/32,a=-1.48+u*2.96,q=Math.sin(u*Math.PI);rim.push([Math.cos(a)*r*.55,Math.sin(a)*r]);inside.push([Math.cos(a)*r*.55-width*Math.pow(q,.75),Math.sin(a)*r]);}
 poly(ctx,[...rim,...inside.toReversed()],palette.shade,alpha*.8,22);
 ctx.translate(6,0);poly(ctx,[...rim,...inside.map(([x,y],i)=>[x+width*.32*Math.sin(i/32*Math.PI),y]).toReversed()],palette.light,alpha,12);
 const edge=inside.map(([x,y],i)=>[rim[i][0]-width*.14*Math.sin(i/32*Math.PI),y]);poly(ctx,[...rim,...edge.toReversed()],palette.edge,alpha*.95,5);
 ctx.translate(-16,0);line(ctx,rim.slice(3,29),palette.body,4,alpha*.65);
 ctx.restore();
}
function wake(ctx,x,y,angle,length,width,alpha=1,palette=BLUE){ctx.save();ctx.translate(x,y);ctx.rotate(angle);const g=ctx.createLinearGradient(-length,0,0,0);g.addColorStop(0,palette.body+'00');g.addColorStop(.7,palette.body+'40');g.addColorStop(1,palette.light+'70');ctx.globalAlpha*=alpha;ctx.fillStyle=g;path(ctx,[[-length,0],[-length*.5,-width*.15],[0,-width*.32],[-30,0],[0,width*.32],[-length*.5,width*.15]]);ctx.fill();for(let i=0;i<3;i++)shard(ctx,-length*(.25+i*.2),width*(i-1)*.5,0,length*(.4-i*.08),2+i,palette.light,.5-i*.12);ctx.restore();}

// Asymmetric impact: a short contact flash, directional shards, then falling debris.
function impact(ctx,x,y,age,{size=250,angle=-.5,palette=BLUE,ground=false}={}){
 if(suppressedContactFx.has(ctx)||age<0||age>.52)return;const u=age/.52,fade=Math.pow(1-u,1.5),flash=1-clamp(age/.105);
 glow(ctx,x,y,size*(.65+u),size*(ground?.3:.65),palette.light,fade*.5);
 if(flash>0){shard(ctx,x,y,angle,size*(.7+u),size*.11,palette.edge,flash);shard(ctx,x,y,angle+Math.PI/2,size*.65,size*.065,palette.edge,flash);}
 for(let i=0;i<11;i++){let n=noise(i+7),a=ground?(-Math.PI+.12+n*(Math.PI-.24)):angle+(n-.5)*4.4,r=size*(.1+(.65+noise(i+31))*(1-Math.pow(1-u,2))),px=x+Math.cos(a)*r,py=y+Math.sin(a)*r+(ground?u*u*size*.4:0);shard(ctx,px,py,a,size*(.13+noise(i+4)*.2)*(1-u)+8,3+noise(i+15)*7,i%3?palette.light:palette.edge,fade);}
 if(ground){for(let sign of [-1,1])poly(ctx,[[x,0],[x+sign*size*(.2+u*1.4),-9],[x+sign*size*(.4+u*1.7),0],[x+sign*size*.3,8]],palette.light,fade*.6,10);}
}
function charge(ctx,x,y,t,amount,palette=BLUE){
 if(amount<=0)return;glow(ctx,x,y,120+amount*100,120+amount*100,palette.light,.2+amount*.25);
 for(let i=0;i<7;i++){let u=(t*1.7+noise(i)*1.3)%1,a=i*2.399+t*.3,r=(1-u)*(160+amount*170);shard(ctx,x+Math.cos(a)*r,y+Math.sin(a)*r,a+Math.PI,12+u*35,3+amount*3,palette.light,Math.sin(u*Math.PI)*amount);}
 const r=16+amount*32,pulse=.88+.12*Math.sin(t*25);shard(ctx,x,y,.3,r*2.5*pulse,r*.5,palette.light,amount);shard(ctx,x,y,Math.PI/2,r*1.9,r*.35,palette.edge,amount);
}
function swordTrail(ctx,id,t,hit,palette=BLUE,options={}){
 const age=t-hit;if(age<-.04||age>.2)return;const alpha=clamp((.2-age)/.15),tip=[],inner=[];
 const start=Math.max(options.trailStart??hit-.05,t-.075);if(t<=start)return;
 for(let i=0;i<=16;i++){let u=i/16,q=skillAnchors(id,start+u*(t-start),options).blade,vx=q.grip.x-q.tip.x,vy=q.grip.y-q.tip.y,len=Math.hypot(vx,vy)||1,w=65*Math.pow(Math.sin(u*Math.PI),.8);tip.push([q.tip.x,q.tip.y]);inner.push([q.tip.x+vx/len*w,q.tip.y+vy/len*w]);}
 poly(ctx,[...tip,...inner.toReversed()],palette.body,alpha*.5,12);line(ctx,tip,palette.light,6,alpha*.7,8);line(ctx,tip.slice(-4),palette.edge,3,alpha);
}
function crossBlade(ctx,x,y,sign,alpha){
 const outer=[],inner=[],edge=[];for(let i=0;i<=30;i++){const u=i/30,px=(u-.5)*520,py=sign*((u-.5)*480+Math.sin(u*Math.PI)*25),width=Math.pow(Math.sin(u*Math.PI),.8)*40;outer.push([px+width*.68,py-sign*width*.74]);inner.push([px-width*.68,py+sign*width*.74]);edge.push([px+width*.25,py-sign*width*.28]);}
 ctx.save();ctx.translate(x,y);poly(ctx,[...outer,...inner.toReversed()],BLUE.body,alpha,16);poly(ctx,[...outer,...edge.toReversed()],BLUE.light,alpha,9);line(ctx,outer.slice(1,-1),BLUE.edge,4,alpha);ctx.restore();
}
const SHIELD_OUTLINE=[[5,-510],[215,-395],[292,-135],[285,235],[105,505],[-95,365],[-135,-210]];
export function shieldFieldState(a,t,end=.64){
 const deploy=clamp(t/.085),fade=clamp((end-t)/.16),scale=.82+.18*deploy;
 // The blade guard projects the field in front of the body; its vertical centre is
 // tied to the torso; the contact flash always lies on the actual projected blade.
 const x=a.blade.grip.x+100,y=a.core.y-20;
 return {x,y,scale,alpha:deploy*fade,outline:SHIELD_OUTLINE,
  bounds:{left:x-135*scale,right:x+292*scale,top:y-510,bottom:y+505},
  contact:{x:a.blade.grip.x+(a.blade.tip.x-a.blade.grip.x)*.28,y:a.blade.grip.y+(a.blade.tip.y-a.blade.grip.y)*.28}};
}
function shield(ctx,id,a,t,hit,success,palette=BLUE,end=.64,pass='front'){
 const f=shieldFieldState(a,t,end);if(f.alpha<=0)return;
 const {x,y,scale,alpha}=f,pts=f.outline,age=t-hit,contact=shieldFieldState(skillAnchors(id,hit),hit,end).contact;
 const localContact={x:(contact.x-x)/scale,y:contact.y-y};
 if(pass==='back'){
 // Energy is projected by the sword guard, not by the unsupported fist.
 poly(ctx,[[a.blade.grip.x,a.blade.grip.y-12],[x-55*scale,a.blade.grip.y-25],[x-55*scale,a.blade.grip.y+25],[a.blade.grip.x,a.blade.grip.y+12]],palette.body,alpha*.18,9);
 line(ctx,[[a.blade.grip.x,a.blade.grip.y],[x-55*scale,a.blade.grip.y]],palette.light,6,alpha*.65,9);
 glow(ctx,a.blade.grip.x,a.blade.grip.y,75,75,palette.light,alpha*.35);
 ctx.save();ctx.translate(x,y);ctx.scale(scale,1);ctx.globalAlpha*=alpha;
 // Dark bevel, blue glass, broad faceted light, then two separate energy rims.
 poly(ctx,pts,'#061b36',.8,8);
 const glass=ctx.createLinearGradient(-135,-280,290,230);glass.addColorStop(0,'#163b7370');glass.addColorStop(.45,'#1459b088');glass.addColorStop(1,'#278fe5b0');
 ctx.fillStyle=glass;path(ctx,pts);ctx.fill();
 poly(ctx,[[5,-510],[215,-395],[292,-135],[285,235],[105,505],[190,200],[204,-130],[145,-340]],palette.body,.24);
 poly(ctx,[[5,-510],[55,-360],[10,240],[105,505],[-95,365],[-135,-210]],'#07316d',.35);
 line(ctx,[...pts,pts[0]],'#072b51',24,.95);
 line(ctx,[...pts,pts[0]],palette.body,16,.85,12);
 line(ctx,[...pts,pts[0]],palette.light,7,.95,10);
 const inset=pts.map(([px,py])=>[60+(px-60)*.88,py*.91]);line(ctx,[...inset,inset[0]],palette.light,3,.65);
 // The clipped honeycomb and drifting scan band read as a shield surface,
 // rather than separate circles floating in front of the character.
 ctx.save();path(ctx,inset);ctx.clip();
 for(let row=-5;row<=5;row++)for(let col=-2;col<=3;col++){
  const hx=col*93+(row%2?46.5:0),hy=row*80,hex=[];
  for(let k=0;k<6;k++){let q=k*TAU/6;hex.push([hx+Math.cos(q)*53,hy+Math.sin(q)*53]);}
  const d=Math.hypot(hx-localContact.x,hy-localContact.y),pulse=success&&age>=0?Math.exp(-Math.pow((d-age*1100)/65,2))*(1-clamp(age/.45)):0;
  if(pulse>.02)poly(ctx,hex,palette.light,pulse*.25);
  line(ctx,[...hex,hex[0]],palette.light,2,.10+pulse*.5);
 }
 const scan=-470+(t*1050)%940;
 const sg=ctx.createLinearGradient(0,scan-85,0,scan+35);sg.addColorStop(0,'#48efff00');sg.addColorStop(.8,'#68f9ff25');sg.addColorStop(1,'#a6ffff00');ctx.fillStyle=sg;ctx.fillRect(-150,scan-85,460,120);
 line(ctx,[[-125,scan],[300,scan-30]],palette.light,3,.26);
 if(success&&age>=0&&age<.4){const u=age/.4;glow(ctx,localContact.x,localContact.y,150+u*240,180+u*240,palette.light,(1-u)*.55);for(let n=0;n<2;n++){const r=40+age*1150-n*65;if(r>0)arc(ctx,localContact.x,localContact.y,r*.6,r,0,TAU,palette.edge,5-n*2,(1-u)*.7);}}
 ctx.restore();
 // Segmented edge conductors and a restrained central projector emblem.
 for(const side of [[pts[1],pts[2]],[pts[2],pts[3]],[pts[3],pts[4]],[pts[5],pts[6]]]){
  const [p,q]=side;for(let i=0;i<3;i++){let u=.13+i*.28,v=u+.14;line(ctx,[[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u],[p[0]+(q[0]-p[0])*v,p[1]+(q[1]-p[1])*v]],palette.edge,4,.75);}
 }
 const cy=a.blade.grip.y-y;line(ctx,[[-45,cy-62],[0,cy-85],[45,cy-62],[45,cy+18],[0,cy+65],[-45,cy+18],[-45,cy-62]],palette.light,5,.7,5);
 poly(ctx,[[-20,cy-38],[20,cy-38],[20,cy],[0,cy+25],[-20,cy]],palette.light,.5);
 // Broad reflected highlight on one bevel, not a wash over the whole shield.
 line(ctx,[[13,-490],[206,-385],[278,-130]],palette.edge,4,.8,5);
 ctx.restore();
 }
 if(pass==='front'&&success&&age>=0&&age<.48){
  const fade=1-clamp(age/.48);impact(ctx,contact.x,contact.y,age,{size:280,angle:0});
  // Reflected slivers leave the outward face, moving toward the attacker.
  for(let i=0;i<8;i++){const theta=(noise(i+81)-.5)*1.8,speed=480+noise(i+19)*700,d=age*speed;shard(ctx,contact.x+Math.cos(theta)*d,contact.y+Math.sin(theta)*d,theta,(45+noise(i)*45)*fade,3+noise(i+12)*4,i%3?palette.light:palette.edge,fade*.9);}
  if(age<.22){ctx.save();ctx.translate(contact.x+age*1200,contact.y);ctx.rotate(Math.PI);crescent(ctx,0,0,85+age*210,17,0,(1-age/.22)*.65);ctx.restore();}
 }
}
function aura(ctx,a,t,front=false){
 const release=SKILLS.burst.hit,age=t-release,fade=clamp(t/.14)*clamp((1.6-t)/.24),gather=clamp(t/release),p=VIOLET;if(!fade)return;
 if(!front){
  glow(ctx,a.core.x,a.core.y,300+gather*100,500,p.body,fade*(age<0?.12+.12*gather:.32));
  // Shoulder-height rising energy, leaving the head, chest and hands readable.
  for(let i=0;i<5;i++){let x=a.core.x+(i-2)*140,h=(420+noise(i+21)*380)*(age<0?.4+.6*gather:1),wave=Math.sin(t*10+i)*18;
   poly(ctx,[[x-45,-55],[x-70,-h*.5],[x-35+wave,-h*.44],[x-25+wave,-h-250],[x+30,-h*.63],[x+58,-h*.75],[x+50,-55]],i%2?p.shade:p.body,fade*(age<0?.13:.24),10);
  }
 }else{
  for(let i=0;i<11;i++){const u=(t*1.1+noise(i+12))%1,x=a.core.x+(noise(i+73)-.5)*780,y=a.core.y+300-u*950;shard(ctx,x,y,-1.5,18+noise(i)*30,3,i%3?p.light:p.edge,fade*Math.sin(u*Math.PI)*.65);}
  if(age<0){glow(ctx,a.core.x,a.core.y,90,130,p.light,gather*.3);}
  else{
   impact(ctx,a.core.x,a.core.y,age,{size:470,palette:p});
   for(const hand of [a.palm,a.free]){glow(ctx,hand.x,hand.y,65,85,p.light,fade*.35);if(age<.26)impact(ctx,hand.x,hand.y,age,{size:150,palette:p});}
   const life=1-clamp(age/.48);arc(ctx,a.pose.x,-14,200+age*900,28+age*60,0,Math.PI,p.light,6,life*.55);
  }
 }
}

// A shot has one immutable launch point and one impact time, even while its hand moves.
export function flyingShotState(fire,t,options={}){
 // fire starts the sword swing. Release when the blade points down, not during
 // the raised-sword anticipation. The edge midpoint is a real projected anchor.
 const releaseAt=fire+.1,{grip,tip}=skillAnchors('flyingSlash',releaseAt,options).blade;
 const origin={x:grip.x+(tip.x-grip.x)*.72,y:grip.y+(tip.y-grip.y)*.72};
 const angle=Math.atan2(tip.y-grip.y,tip.x-grip.x),vx=Math.cos(angle)*2200,vy=Math.sin(angle)*2200;
 const groundReach=245*(Math.hypot(Math.cos(angle),.55*Math.sin(angle))-.55*Math.sin(angle));
 const flight=Math.max(.05,(-groundReach-origin.y)/vy),age=t-releaseAt;
 return {age,origin,releaseAt,groundReach,x:origin.x+vx*Math.min(Math.max(age,0),flight),y:origin.y+vy*Math.min(Math.max(age,0),flight),angle,impactAt:releaseAt+flight,impactAge:age-flight,alive:age>=0&&age<flight,visible:age>=0&&age<flight+.52};
}
export function flyingThrusters(a){return ['leftFoot','rightFoot'].map((id,i)=>{const n=a.nodes.find(n=>n.id===id).world,dx=i?10:-40,dy=i?120:140;return {x:n.x+dx*Math.cos(n.a)-dy*Math.sin(n.a),y:n.y+dx*Math.sin(n.a)+dy*Math.cos(n.a)};});}
function flying(ctx,t,s,options){for(const fire of options.manualShots??s.shots){let q=flyingShotState(fire,t,options);if(t>fire&&t<q.releaseAt)swordTrail(ctx,'flyingSlash',t,fire+.045,BLUE,{...options,trailStart:fire+.006});if(!q.visible)continue;if(q.alive){let scale=.45+.55*clamp(q.age/.065),alpha=clamp(q.age/.018),r=245*scale;wake(ctx,q.x,q.y,q.angle,210,70,alpha);crescent(ctx,q.x-Math.cos(q.angle)*r*.55,q.y-Math.sin(q.angle)*r*.55,r,75*scale,q.angle,alpha);impact(ctx,q.origin.x,q.origin.y,q.age,{size:100,angle:q.angle});}else impact(ctx,q.x,0,q.impactAge,{size:350,angle:-1.05,ground:true});}}
function orb(ctx,a,t,s){const emit=skillAnchors('lightCannon',s.hit).palm,age=t-s.hit;
 if(age<0){charge(ctx,a.palm.x,a.palm.y,t,clamp(t/s.hit));return;}
 const arrival=(2300-emit.x)/3100;if(age<arrival){const x=emit.x+age*3100,y=emit.y;wake(ctx,x,y,0,400,110);glow(ctx,x,y,150,95,BLUE.light,.45);poly(ctx,[[x-160,y],[x-60,y-73],[x+40,y-65],[x+110,y],[x+40,y+65],[x-60,y+73]],BLUE.body,1,16);poly(ctx,[[x-95,y],[x-20,y-47],[x+45,y-35],[x+95,y],[x+45,y+35],[x-20,y+47]],BLUE.light);shard(ctx,x+20,y,0,140,22,BLUE.edge);}
 impact(ctx,emit.x,emit.y,age,{size:140,angle:0});impact(ctx,2300,emit.y,age-arrival,{size:360,angle:0});
}
function beam(ctx,a,t){
 const x=(a.palm.x+a.free.x)/2+60,y=(a.palm.y+a.free.y)/2,start=.75,end=2.95;
 if(t<start){charge(ctx,x,y,t,clamp(t/start),VIOLET);charge(ctx,x+25,y,t+.3,clamp(t/start)*.65);return;}
 if(t>=end){const age=t-end;for(let i=0;i<12;i++){let px=x+noise(i)*3000;shard(ctx,px,y+(noise(i+7)-.5)*110,0,90,4,BLUE.light,(1-clamp(age/.35))*.5);}return;}
 const ramp=clamp((t-start)/.1)*clamp((end-t)/.15),pulse=(1+.035*Math.sin(t*51)),w=175*ramp*pulse,tip=Math.min(3800,x+(t-start)*18000),len=tip-x;if(len<=0)return;
 ctx.save();ctx.translate(x,y);glow(ctx,len*.45,0,len*.65,200*ramp,BLUE.body,.28);
 const top=[],bottom=[];for(let i=0;i<=30;i++){let u=i/30,shape=.45+.55*Math.min(1,u*8),jag=1+Math.sin(i*2.8+t*31)*.12;top.push([u*len,-w*shape*jag]);bottom.push([u*len,w*shape*(1+Math.cos(i*2.1-t*27)*.1)]);}
 poly(ctx,[...top,...bottom.toReversed()],VIOLET.body,.65,22);
 ctx.scale(1,.7);poly(ctx,[...top,...bottom.toReversed()],BLUE.light,.95,16);ctx.scale(1,.52);poly(ctx,[...top,...bottom.toReversed()],BLUE.edge,1,6);ctx.restore();
 // Longitudinal currents, never floating ring bubbles around the beam.
 for(let i=0;i<7;i++){let u=(t*2.4+noise(i))%1,px=x+u*len,py=y+(noise(i+2)-.5)*w*1.2;shard(ctx,px,py,0,120+noise(i)*230,3, i%3?BLUE.edge:VIOLET.light,.55*ramp);}
 for(let i=0;i<4;i++){const u=(t*1.8+noise(i+24))%1,px=x+len*u;wake(ctx,px,y+(i%2?1:-1)*w*1.1,0,220,25,.35*ramp,i%2?VIOLET:BLUE);}
 glow(ctx,x+30,y,180,180,BLUE.light,.5*ramp);crescent(ctx,x+35,y,135*ramp,30,0,.85,BLUE);
 if(tip>=2300){const arrival=start+(2300-x)/18000,cycle=(t-arrival)% .18;impact(ctx,2300,y,cycle,{size:310,angle:Math.PI*.9});}
}
function thunder(ctx,t,a,s,back){
 const begin=s.travel[0],finish=s.travel[1],age=t-finish,alpha=clamp((t-begin)/.035)*(1-clamp(age/.3));if(!alpha)return;
 const from=skillAnchors('thunder',begin).core,to=skillAnchors('thunder',finish).core,end=Math.min(to.x,a.core.x+260),y=(from.y+to.y)/2;
 if(back){poly(ctx,[[from.x-180,y-20],[end,y-120],[end+100,y],[end,y+100],[from.x-180,y+20]],BLUE.body,alpha*.32,20);for(let i=0;i<6;i++){let yy=y+(noise(i)-.5)*450;shard(ctx,from.x+(end-from.x)*noise(i+19),yy,0,300+noise(i)*300,3+i%2*3,BLUE.light,alpha*.65);}let pts=[];for(let i=0;i<=18;i++){let u=i/18;pts.push([from.x+(end-from.x)*u,y+Math.sin(i*13.8)*50]);}line(ctx,pts,BLUE.light,8,alpha,14);line(ctx,pts,BLUE.edge,3,alpha);}
 else{line(ctx,[[from.x,y],[end+250,y]],BLUE.light,12,alpha*.8,14);impact(ctx,to.x+300,y,age,{size:350,angle:0});}
}
export function drawSkillEffects(ctx,id,t,a,{layer='front',manualShots=null,counterSuccess=true,hitTarget=true,state=null,contactEffects=true}={}){
 const alreadySuppressed=suppressedContactFx.has(ctx);if(!contactEffects)suppressedContactFx.add(ctx);
 try{
 const s=SKILLS[id],options={manualShots,counterSuccess},back=layer==='back';ctx.save();
 if(NEW_SKILLS[id]){drawExpansionEffects(ctx,id,t,a,{layer,hitTarget,state},{BLUE,poly,line,glow,shard,crescent,wake,impact,charge,swordTrail,anchor:skillAnchors});ctx.restore();return;}
 if(back){
  if(s.fx==='shield')shield(ctx,id,a,t,s.hit,counterSuccess,BLUE,.64,'back');
  if(s.fx==='counter'&&counterSuccess)shield(ctx,id,a,t,.1,true,BLUE,.38,'back');
  if(s.fx==='aura')aura(ctx,a,t);
  if(s.fx==='charged'&&t<s.hit){let u=clamp(t/1.05);glow(ctx,a.core.x,a.core.y,300,460,BLUE.body,u*.2);}
  if(s.fx==='flying'&&t>.2&&t<4.5){const alpha=clamp((t-.2)/.15)*clamp((4.5-t)/.2);for(const {x,y} of flyingThrusters(a)){let h=160+Math.sin(t*35+x)*25;poly(ctx,[[x-25,y-8],[x+25,y-8],[x+24,y+30],[x+4,y+h],[x-20,y+30]],BLUE.body,.7*alpha,13);poly(ctx,[[x-10,y],[x+10,y],[x+9,y+30],[x,y+h*.7]],BLUE.edge,.9*alpha,6);}glow(ctx,a.pose.x,-10,260,55,BLUE.light,alpha*.25);}
  if(s.fx==='thunder')thunder(ctx,t,a,s,true);
  if(s.fx==='footsteps'){for(let phase of [0,.5]){let age=((t/s.duration-phase+1)%1)*s.duration;if(age<.2){let u=age/.2,x=a.pose.x+(phase===0?150:-180);for(let i=0;i<4;i++)shard(ctx,x-u*(100+i*35),-10-Math.sin(u*Math.PI)*(20+i*8),-.4,25*(1-u)+5,4,BLUE.light,(1-u)*.55);}}}
  ctx.restore();return;
 }
 if(['dashSlash','counter','cross','charged'].includes(s.fx)&&(id!=='parryCounter'||counterSuccess))swordTrail(ctx,id,t,s.hit,BLUE,options);
 if(s.fx==='shield')shield(ctx,id,a,t,s.hit,counterSuccess);
 if(s.fx==='counter'&&counterSuccess){shield(ctx,id,a,t,.1,true,BLUE,.38);const origin=skillAnchors(id,s.hit).blade.tip;impact(ctx,origin.x,origin.y,t-s.hit,{size:260,angle:-.4});}
 if(s.fx==='impact')impact(ctx,a.core.x+80,a.core.y,(t-s.hit)*(s.referenceDuration?s.referenceDuration/s.duration:1),{size:230,angle:Math.PI,palette:VIOLET});
 if(s.fx==='landing')impact(ctx,a.pose.x,0,t-s.hit,{size:330,ground:true});
 if(s.fx==='dashSlash'){const p=skillAnchors(id,s.hit).blade.tip;impact(ctx,p.x,p.y,t-s.hit,{size:260,angle:0});}
 if(s.fx==='thunder')thunder(ctx,t,a,s,false);
 if(s.fx==='cross'&&t>=s.hit){const age=t-s.hit,origin=skillAnchors(id,s.hit).blade.grip,arrival=(2300-origin.x-200)/4000;if(age<arrival){let x=origin.x+200+age*4000,y=origin.y-40,alpha=clamp(age/.04);wake(ctx,x,y,0,240,200,alpha*.65);crossBlade(ctx,x,y,-1,alpha);crossBlade(ctx,x,y,1,alpha);glow(ctx,x,y,70,70,BLUE.light,.45);}impact(ctx,2300,origin.y-40,(age-arrival)*1.5,{size:420,angle:0});}
 if(s.fx==='aura')aura(ctx,a,t,true);
 if(s.fx==='charged'){if(t<s.hit)charge(ctx,a.blade.grip.x,a.blade.grip.y,t,clamp(t/1.05));else{let age=t-s.hit,p=skillAnchors(id,s.hit).blade.grip,arrival=(2300-p.x-200)/3000;if(age<arrival){let x=p.x+200+age*3000,alpha=clamp(age/.025);wake(ctx,x,p.y,-.12,460,290,alpha);crescent(ctx,x,p.y,480,115,-.12,alpha);}impact(ctx,2300,p.y,age-arrival,{size:490,angle:-.1});}}
 if(s.fx==='orb')orb(ctx,a,t,s);
 if(s.fx==='beam')beam(ctx,a,t);
 if(s.fx==='flying')flying(ctx,t,s,options);
 ctx.restore();
 }finally{if(!alreadySuppressed)suppressedContactFx.delete(ctx);}
}

// Preview target feedback follows the travelling VFX, not the launch keyframe.
export function skillTargetContact(id,t,a,{counterSuccess=true}={}){
 const s=SKILLS[id];if(id==='parryCounter'&&!counterSuccess)return false;
 if(s.fx==='orb'){const p=skillAnchors(id,s.hit).palm,age=t-s.hit-(2300-p.x)/3100;return age>=0&&age<.22;}
 if(s.fx==='cross'||s.fx==='charged'){const p=skillAnchors(id,s.hit).blade.grip,speed=s.fx==='cross'?4000:3000,age=t-s.hit-(2300-p.x-200)/speed;return age>=0&&age<.22;}
 if(s.fx==='beam'){const x=(a.palm.x+a.free.x)/2+60;return t>=.75+(2300-x)/18000&&t<2.95;}
 return ['counter','dashSlash','thunder'].includes(s.fx)&&Math.abs(t-s.hit)<.16;
}
