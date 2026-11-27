import {BOSS_SIZE,METEOR_RADIUS,WAVE_SHAPE} from './motion.mjs';

// Iron Fist: hot steel, hydraulic thrust and impact dust. Pure draw functions.
export const BOSS_FX_STYLE=Object.freeze({
 ink:'#251d19',ember:'#9d301c',heat:'#ff5926',energy:'#ff8a32',edge:'#ffc363',core:'#fff1cb',steel:'#655951',dust:'#aa7550'
});
const P=BOSS_FX_STYLE,TAU=Math.PI*2,clamp=v=>Math.max(0,Math.min(1,v)),smooth=v=>{v=clamp(v);return v*v*(3-2*v)},mix=(a,b,u)=>a+(b-a)*u;
const hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const alpha=(hex,a)=>hex+Math.round(clamp(a)*255).toString(16).padStart(2,'0');
function stroke(c,pts,color,width=2){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.stroke()}
function oval(c,x,y,rx,ry,color,width=2,start=0,end=TAU){c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,start,end);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
function bloom(c,x,y,r,opacity=.2){c.save();const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,alpha(P.energy,opacity));g.addColorStop(.3,alpha(P.heat,opacity*.55));g.addColorStop(1,alpha(P.heat,0));c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()}
function flame(c,length,width,fill,time=0,seed=0){
 const pts=[[8,-width]],N=56,bulge=(u,center,spread)=>Math.exp(-(((u-center)/spread)**2));
 // Unequal broad turbulence lobes; the lower edge remains one continuous curve.
 for(let i=0;i<=N;i++){const u=i/N,x=-length*u,w=width*(1-u)**.7*(1+.1*bulge(u,.24+Math.sin(time*9+seed)*.025,.12)+.07*bulge(u,.67,.15)-.06*bulge(u,.45,.1)),drift=Math.sin(u*7-time*11+seed)*u*(1-u)*width*.08;pts.push([x,-w+drift]);}
 for(let i=N;i>=0;i--){const u=i/N,x=-length*u,w=width*(1-u)**.7*(1+.055*Math.sin(u*7+time*7+seed));pts.push([x,w+Math.sin(u*6-time*9+seed)*u*(1-u)*width*.06]);}pts.push([8,width]);
 c.beginPath();const last=pts.at(-1);c.moveTo((last[0]+pts[0][0])/2,(last[1]+pts[0][1])/2);for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];c.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2);}c.closePath();c.fillStyle=fill;c.fill();
}
function sparks(c,age,duration,{count=16,strength=1,ground=false}={}){
 c.save();c.lineCap='round';
 for(let i=0;i<count;i++){
  const delay=hash(i+43)*.065,t=age-delay,life=duration*(.54+hash(i+94)*.46);if(t<0||t>=life)continue;
  const u=t/life,a=(ground?-Math.PI:0)+(.08+.84*hash(i+12))*(ground?Math.PI:TAU),speed=(170+hash(i+7)*370)*strength,vx=Math.cos(a)*speed,vy=Math.sin(a)*speed*(ground?.68:.8),g=ground?480:180;
  const at=t=>({x:vx*t,y:vy*t+g*t*t}),head=at(t),tail=at(Math.max(0,t-(.008+.018*hash(i+5))*(1-u*.6)));
  c.save();c.globalAlpha*=(1-u)**1.3;c.shadowColor=P.heat;c.shadowBlur=i%3?0:4;
  stroke(c,[[tail.x,tail.y],[head.x,head.y]],P.heat,2.7);c.shadowBlur=0;
  stroke(c,[[mix(tail.x,head.x,.35),mix(tail.y,head.y,.35)],[head.x,head.y]],i%3?P.edge:P.core,1.15);
  if(i%4===0){c.fillStyle=P.core;c.beginPath();c.arc(head.x,head.y,1.3*(1-u*.6),0,TAU);c.fill();}c.restore();
 }
 c.restore();
}
function groundBand(c,x,y,r,width,opacity=1,time=0){
 c.save();c.translate(x,y);c.scale(1,1/2.1);c.globalAlpha*=opacity;c.lineJoin='round';
 const N=100,outer=[],inner=[];
 // Broken thickness and fine ripples live inside the real hit band's width.
 for(let i=0;i<=N;i++){const a=i/N*TAU,grain=Math.sin(a*11-time*17)*1.2+Math.sin(a*23+time*29)*.65,w=width*(.6+.22*Math.sin(a*5+time*8)+.18*Math.sin(a*13-time*13)),radius=r+grain;outer.push([Math.cos(a)*(radius+w*.55),Math.sin(a)*(radius+w*.55)]);inner.push([Math.cos(a)*(radius-w*.55),Math.sin(a)*(radius-w*.55)]);}
 c.beginPath();outer.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));inner.toReversed().forEach(([x,y])=>c.lineTo(x,y));c.closePath();
 const g=c.createLinearGradient(-r,-r*.5,r,r*.65);g.addColorStop(0,alpha(P.ember,.65));g.addColorStop(.3,P.heat);g.addColorStop(.68,P.energy);g.addColorStop(1,P.edge);
 c.fillStyle=g;c.shadowColor=P.heat;c.shadowBlur=9;c.fill();c.shadowBlur=0;
 // Broken glints on the pressure lip and fading wakes just behind it.
 for(let i=0;i<13;i++){const a=i/13*TAU+.08,span=.045+hash(i+77)*.12,rr=r+Math.sin(a*11-time*17)*1.2;c.globalAlpha=opacity*(.45+.35*hash(i+32));oval(c,0,0,rr,rr,i%3?P.edge:P.core,1.3,a,a+span);if(i%2){c.globalAlpha=opacity*.26;oval(c,0,0,Math.max(1,r-width*(1.1+hash(i))),Math.max(1,r-width*(1.1+hash(i))),P.energy,2,a+.08,a+.08+span*1.4);}}
 c.restore();
}
function dustRoll(c,age,duration,strength){
 const u=clamp(age/duration);c.save();
 // Staggered billows: shaded foot, warm middle, a broken lit upper rim.
 for(const side of [-1,1])for(let i=0;i<5;i++){
  const delay=i*.025,t=age-delay;if(t<0)continue;const v=clamp(t/(duration-delay)),px=side*(49+(70+i*23)*Math.sqrt(v))*strength,py=4-Math.sin(Math.PI*v)*9,rx=(10+i*2.2+v*19)*strength,ry=(7+Math.sin(Math.PI*v)*(8+i))*strength;
  c.save();c.translate(px,py);c.globalAlpha*=(1-v)**1.65*(.46-i*.045);const g=c.createLinearGradient(0,-ry,0,5);g.addColorStop(0,alpha(P.dust,.72));g.addColorStop(.52,alpha(P.steel,.85));g.addColorStop(1,alpha(P.ink,0));
  c.beginPath();c.moveTo(-rx,4);c.bezierCurveTo(-rx*.9,-ry*.45,-rx*.5,-ry*1.15,-rx*.1,-ry);c.bezierCurveTo(rx*.2,-ry*1.25,rx*.78,-ry*.55,rx,3);c.closePath();c.fillStyle=g;c.fill();
  c.globalAlpha*=.7;c.strokeStyle=P.dust;c.lineWidth=1.3;c.beginPath();c.moveTo(-rx*.75,-ry*.4);c.bezierCurveTo(-rx*.5,-ry*.95,rx*.05,-ry*.95,rx*.35,-ry*.65);c.stroke();
  c.globalAlpha*=.6;c.strokeStyle=P.edge;c.lineWidth=.75;c.beginPath();c.moveTo(-rx*.45,-ry*.8);c.quadraticCurveTo(-rx*.2,-ry*1.02,rx*.06,-ry*.85);c.stroke();c.restore();
 }
 c.restore();
}
function fragments(c,age,duration,strength){
 const u=clamp(age/duration);c.save();
 for(let i=0;i<11;i++){const life=duration*(.65+.35*hash(i+19));if(age>=life)continue;const v=age/life,side=i%2?1:-1,vx=side*(85+hash(i+3)*210)*strength,vy=-(65+hash(i+9)*155)*strength,x=side*(i<4?64:25)*strength+vx*age,y=vy*age+360*age*age,w=(2.6+hash(i+5)*5)*strength;
  c.save();c.translate(x,y);c.rotate((hash(i+17)-.5)*2+age*(side*7+i*.8));c.globalAlpha*=(1-v)**1.1;c.fillStyle=P.steel;c.strokeStyle=P.ink;c.lineWidth=1.6;c.beginPath();c.moveTo(-w,-w*.1);c.lineTo(-w*.3,-w*.7);c.lineTo(w*.8,-w*.4);c.lineTo(w*.6,w*.55);c.lineTo(-w*.55,w*.6);c.closePath();c.fill();c.stroke();
  c.fillStyle=alpha(P.dust,.85);c.beginPath();c.moveTo(-w,-w*.1);c.lineTo(-w*.3,-w*.7);c.lineTo(w*.8,-w*.4);c.lineTo(w*.1,0);c.closePath();c.fill();c.strokeStyle=alpha(P.edge,.5*(1-v));c.lineWidth=.8;stroke(c,[[-w*.3,-w*.7],[w*.8,-w*.4]],c.strokeStyle,.8);c.restore();
 }c.restore();
}
export function chargeHalo(c,pt,u,time,{size=1}={}){
 if(u<=0)return;c.save();c.translate(pt.x,pt.y);c.scale(size,size);c.globalAlpha*=clamp(u);c.lineCap='round';
 bloom(c,0,0,92,.22);const turn=time*1.8;
 // Two short heat collars, behind the gauntlet rather than a magic circle.
 for(let i=0;i<2;i++){const a=turn+i*Math.PI;c.shadowColor=P.heat;c.shadowBlur=8;oval(c,0,0,58,41,P.heat,6,a,a+.85);c.shadowBlur=0;oval(c,0,0,58,41,P.edge,2,a+.1,a+.7);}
 for(let i=0;i<4;i++){const a=i*TAU/4+.35,k=(time*1.7+i/4)%1,r=95-35*k;c.globalAlpha=u*(.2+.6*k);stroke(c,[[Math.cos(a)*(r+9),Math.sin(a)*(r+9)*.6],[Math.cos(a)*r,Math.sin(a)*r*.6]],P.edge,3);}
 for(let i=0;i<8;i++){const a=turn*.6+i*TAU/8,f=(time*2+hash(i+51))%1,r=62+f*17;c.save();c.globalAlpha*=u*(1-f)*.6;stroke(c,[[Math.cos(a)*r,Math.sin(a)*r*.65],[Math.cos(a)*(r+2),Math.sin(a)*(r+2)*.65]],i%3?P.energy:P.core,.8+hash(i));c.restore();}
 c.restore();
}
export function jet(c,pt,dir,time,{size=1,power=1}={}){
 if(power<=0)return;c.save();c.translate(pt.x,pt.y);c.scale(dir*size,size);c.globalAlpha*=power;c.lineJoin='round';
 const length=121+Math.sin(time*43)*9+Math.sin(time*71)*4;
 bloom(c,-35,0,105,.17);const outer=c.createLinearGradient(12,0,-length,0);outer.addColorStop(0,P.edge);outer.addColorStop(.16,P.heat);outer.addColorStop(.6,alpha(P.heat,.8));outer.addColorStop(1,alpha(P.ember,0));
 flame(c,length,24,outer,time,0);
 const middle=c.createLinearGradient(8,0,-length*.88,0);middle.addColorStop(0,P.core);middle.addColorStop(.23,P.edge);middle.addColorStop(.7,P.energy);middle.addColorStop(1,alpha(P.heat,0));flame(c,length*.9,15,middle,time,1.7);
 flame(c,length*.58,4.3,alpha(P.core,.94),time,3.1);
 // Pressure cells expand down the jet and break up as they travel backwards.
 for(let i=0;i<4;i++){const phase=(time*3+i/4)%1,x=-18-phase*length*.8,w=4+(1-phase)*7,h=3+(1-phase)*9;c.save();c.globalAlpha*=(1-phase)*.42;c.fillStyle=alpha(P.core,.5);c.strokeStyle=alpha(P.energy,.8);c.lineWidth=.8;c.beginPath();c.moveTo(x+w*.7,0);c.quadraticCurveTo(x,h*.42,x-w*.7,0);c.quadraticCurveTo(x,-h*.42,x+w*.7,0);c.fill();c.stroke();c.restore();}
 // Flow filaments have individual phase and taper; they are not static spokes.
 for(let i=0;i<7;i++){const phase=(time*(2.6+hash(i)*.7)+hash(i+5))%1,x=-(.35+phase*.65)*length,y=(hash(i+9)-.5)*26*(.2+phase),len=15+phase*21;c.save();c.globalAlpha*=(1-phase)*.52;c.strokeStyle=i%3?P.edge:P.core;c.lineWidth=i%3?.9:1.4;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-len*.5,y+Math.sin(time*24+i)*3,x-len,y*(1+phase*.35));c.stroke();c.restore();}
 for(let i=0;i<9;i++){const phase=(time*(2+hash(i)) + hash(i+30))%1,x=-55-phase*130,y=(hash(i+11)-.5)*(20+phase*40);c.save();c.globalAlpha*=(1-phase)**2*.65;stroke(c,[[x,y],[x-4-8*phase,y+Math.sin(i+time*9)*2]],i%4?P.energy:P.core,.8+hash(i+22));c.restore();}
 c.restore();
}
export function strikeFlash(c,pt,age,{size=1,strength=1}={}){
 if(age<0||age>.28)return;const u=age/.28;c.save();c.translate(pt.x,pt.y);c.scale(size,size);c.globalAlpha*=1-u;
 bloom(c,0,0,72*strength,.25*(1-u));
 if(u<.3){c.save();c.rotate(-.35);c.fillStyle=P.core;c.beginPath();c.ellipse(0,0,12*strength,28*strength,0,0,TAU);c.fill();c.restore();}
 sparks(c,age,.28,{count:17,strength});c.restore();
}
export function impactBurst(c,x,y,age,{front=false,size=1,strength=1,duration=.7,pressure=true}={}){
 if(age<0||age>=duration)return;const u=age/duration;c.save();c.translate(x,y);c.scale(size,size);c.lineCap='round';c.lineJoin='round';
 if(!front){
  const r=(35+Math.sqrt(u)*225)*strength;c.save();c.scale(1,.42);bloom(c,0,0,210*strength,.2*(1-u));c.restore();
  if(pressure)groundBand(c,0,0,r,Math.max(3,19*(1-u)),(1-u)**1.2,age);
  // Broken concentric plates form the compressed contact patch, not an empty hoop.
  c.save();c.globalAlpha*=(1-u)*.8;
  for(let layer=0;layer<2;layer++){c.beginPath();for(let i=0;i<22;i++){const a=i/22*TAU,rr=(42+layer*15+hash(i+37)*12)*strength*(.8+.2*Math.sqrt(u)),px=Math.cos(a)*rr,py=Math.sin(a)*rr*.3;i?c.lineTo(px,py):c.moveTo(px,py);}c.closePath();c.fillStyle=layer?alpha(P.ember,.24):P.ink;c.fill();c.strokeStyle=alpha(layer?P.energy:P.steel,layer?.32:.6);c.lineWidth=layer?1.2:3;c.stroke();}c.restore();
  if(u<.23){c.save();c.globalAlpha*=1-u/.23;c.shadowColor=P.energy;c.shadowBlur=10;c.fillStyle=P.core;c.beginPath();c.ellipse(0,0,(24+u*155)*strength,7*strength,0,0,TAU);c.fill();c.restore();}
  // Short branched cracks widen at the strike and die into hairline tips.
  c.save();c.globalAlpha*=(1-u)*.8;
  for(let i=0;i<3;i++){const a=[.3,2.55,4.8][i],reach=Math.min((35+hash(i+63)*55)*strength*smooth(Math.min(1,u*8)),r*.48),pts=[];for(let j=0;j<5;j++){const d=reach*j/4,bend=(hash(i*13+j+33)-.5)*18;pts.push([Math.cos(a)*d-Math.sin(a)*bend,Math.sin(a)*d*.32+Math.cos(a)*bend*.3]);}stroke(c,pts,P.ink,3);for(let j=0;j<2;j++)stroke(c,[pts[j],pts[j+1]],alpha(P.energy,(1-j/3)*.38),1.2-j*.3);if(i===1){const q=pts[2];stroke(c,[q,[q[0]+Math.cos(a+.8)*reach*.22,q[1]+Math.sin(a+.8)*reach*.08]],P.ink,1.1);}}
  c.restore();
 }else{
  dustRoll(c,age,duration,strength);fragments(c,age,duration,strength);sparks(c,age,duration,{count:18,strength,ground:true});
 }
 c.restore();
}
export function drawRocketTrail(c,q,time,size=1){
 if(!q)return;const dx=q.target.x-q.start.x,dy=q.target.y-q.start.y,len=Math.hypot(dx,dy)||1,vx=dx/len*(q.returning?-1:1),vy=dy/len*(q.returning?-1:1);
 const sample=t=>{if(t<=.8)return q.start;if(t<1.65){const u=smooth((t-.8)/.85);return{x:mix(q.start.x,q.target.x,u),y:mix(q.start.y,q.target.y,u)}}const u=smooth(t-1.65);return{x:mix(q.target.x,q.start.x,u),y:mix(q.target.y,q.start.y,u)}};
 c.save();c.lineCap='round';
 for(let i=0;i<7;i++){const head=sample(Math.max(.8,time-i*.022)),tail=sample(Math.max(.8,time-(i+1)*.022)),fade=(1-i/7)**1.8;c.save();c.globalAlpha*=fade*(q.returning?.25:.38);stroke(c,[[tail.x,tail.y],[head.x,head.y]],P.heat,(19-i*1.5)*size);c.globalAlpha*=1.8;stroke(c,[[tail.x,tail.y],[head.x,head.y]],P.edge,(3-i*.25)*size);c.restore();}
 c.translate(q.point.x-vx*38*size,q.point.y-vy*38*size);c.rotate(Math.atan2(vy,vx));jet(c,{x:0,y:0},1,time,{size:size*(q.returning?.7:.96),power:q.returning?.76:1});c.restore();
}
export function drawWaveCrest(c,w){
 const fade=clamp((WAVE_SHAPE.lifetime-w.age)*2),r=w.radius;if(r<=0)return;
 groundBand(c,w.x,w.y,r,16+w.index*2,fade,w.age);
 // Fine embers and pressure-driven dust sit behind the real wave front.
 c.save();c.lineCap='round';
 for(let i=0;i<18;i++){const a=(i+hash(i+31)*.4)/18*TAU,life=(w.age*(1.4+hash(i))+hash(i+25))%1,rr=Math.max(0,r-8-life*48),x=w.x+Math.cos(a)*rr,y=w.y+Math.sin(a)*rr/2.1-Math.sin(Math.PI*life)*8;c.save();c.globalAlpha*=fade*(1-life)*.4;stroke(c,[[x,y],[x-Math.cos(a)*(3+life*8),y-Math.sin(a)*(2+life*3)]],i%4?P.energy:P.core,.7+hash(i+6)*.7);c.restore();}
 for(let i=0;i<7;i++){const a=(i+.2)/7*TAU,life=(w.age*1.5+hash(i+88))%1,rr=Math.max(0,r-life*40),x=w.x+Math.cos(a)*rr,y=w.y+Math.sin(a)*rr/2.1-3;c.save();c.globalAlpha*=fade*(1-life)*.12;c.fillStyle=P.dust;c.beginPath();c.ellipse(x,y,5+life*12,2+life*4,0,0,TAU);c.fill();c.restore();}
 c.restore();
 if(w.age<.43)impactBurst(c,w.x,w.y,w.age,{strength:(.7+w.index*.13)*BOSS_SIZE,duration:.43,pressure:false});
}
export function drawSkillBack(c,arena,emitter){
 const b=arena.boss,a=b.action;if(!a)return;const t=a.t,pt=emitter(b,a,t);
 if(a.id==='charge'){
  if(t<.55)chargeHalo(c,pt,t/.55,t,{size:BOSS_SIZE});
  if(t>=.55&&t<1.05){jet(c,emitter(b,a,t,'ventL'),b.facing,t,{size:1.1*BOSS_SIZE});c.save();c.lineCap='round';c.globalAlpha=.5;for(let i=0;i<4;i++){const y=b.y-(65+i*52)*BOSS_SIZE,x=b.x-b.facing*(85+hash(i)*40)*BOSS_SIZE,l=(55+hash(i+6)*85)*BOSS_SIZE;stroke(c,[[x,y],[x-b.facing*l,y]],i%2?P.energy:P.edge,2.5);}c.restore();}
 }else if(a.id==='rocket'&&t<.8)chargeHalo(c,pt,clamp(t/.65),t,{size:BOSS_SIZE});
 else if(a.id==='waves'){
  const phase=t%2;if(phase<2/3&&phase>.2)chargeHalo(c,pt,(phase-.2)/.47*.6,t,{size:.7*BOSS_SIZE});
 }else if(a.id==='meteor'&&t>=2.3&&t<2.65){
  const u=smooth((t-2.3)/.35),y=b.y-720*(1-u)-160;
  c.save();c.translate(b.x,y);c.globalAlpha=.8;
  for(const sign of [-1,1]){const x=sign*76;c.beginPath();c.moveTo(x,55);c.bezierCurveTo(x+sign*30,-15,x+sign*21,-130,x-sign*8,-240);c.bezierCurveTo(x-sign*10,-100,x-sign*22,10,x,55);c.closePath();const g=c.createLinearGradient(0,55,0,-240);g.addColorStop(0,P.energy);g.addColorStop(.35,P.heat);g.addColorStop(1,alpha(P.ember,0));c.fillStyle=g;c.fill();stroke(c,[[x,-10],[x+sign*8,-95]],P.edge,3);}
  for(const sign of [-1,1])for(let i=0;i<3;i++){const x=sign*(65+i*11),length=100+i*43,phase=t*(19+i*2)+i;c.save();c.globalAlpha*=(.42-i*.08);const g=c.createLinearGradient(0,8,0,-length);g.addColorStop(0,P.core);g.addColorStop(.22,P.edge);g.addColorStop(1,alpha(P.heat,0));c.strokeStyle=g;c.lineWidth=1.2+i*.3;c.beginPath();c.moveTo(x,20);c.bezierCurveTo(x+Math.sin(phase)*8,-length*.25,x+sign*14,-length*.7,x+Math.sin(phase+1)*10,-length);c.stroke();c.restore();}
  c.restore();
 }
}
export function drawSkillFront(c,arena,emitter){
 const a=arena.boss.action;if(!a)return;const t=a.t;
 if(a.id==='rocket'&&t>=2.65&&t<2.9){const p=emitter(arena.boss,a,2.65),age=t-2.65;strikeFlash(c,p,age,{size:.75,strength:.7});}
}
