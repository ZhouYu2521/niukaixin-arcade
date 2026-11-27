// Independent closed-loop chain in saw-local coordinates. Shared by live Canvas
// rendering and transparent frame export; no CSS vibration or whole-image spin.
export const CHAIN_GEOMETRY={rear:[121,116],nose:[615,401],radiusAlong:84,radiusAcross:94,toothCount:28};
export const CHAIN_PORTS={upperMouthAlong:260,lowerMouthAlong:170,upper:[[236,-87],[236,-129],[247,-140],[305,-140],[321,-124],[321,-88]],lower:[[163,64],[242,64],[257,81],[249,126],[234,134],[176,134],[163,119]]};
const G=CHAIN_GEOMETRY,dx=G.nose[0]-G.rear[0],dy=G.nose[1]-G.rear[1],L=Math.hypot(dx,dy),u=[dx/L,dy/L],v=[-u[1],u[0]];
const points=[[168,35]];
function line(end,steps=160){const start=points.at(-1);for(let i=1;i<=steps;i++){const t=i/steps;points.push(start.map((v,j)=>v+(end[j]-v)*t));}}
function bezier(a,b,end,steps=100){const start=points.at(-1);for(let i=1;i<=steps;i++){const t=i/steps,s=1-t;points.push(start.map((v,j)=>s*s*s*v+3*s*s*t*a[j]+3*s*t*t*b[j]+t*t*t*end[j]));}}
// Follow the actual asymmetric guide's black perimeter, rather than imposing a
// symmetric capsule that leaves pieces of the original lower teeth stationary.
line([658,318]);bezier([691,337],[708,369],[704,402]);bezier([703,446],[681,478],[645,488]);bezier([622,496],[604,494],[587,484],60);
line([550,462],30);line([500,432],40);line([450,399],40);line([400,368],40);line([350,339],40);line([300,307],40);line([250,282],40);line([195,251],40);line([130,216],40);line([95,207],30);
bezier([25,190],[15,30],[168,35]);
export const CHAIN_POINTS=points;
const lengths=[0];for(let i=1;i<points.length;i++)lengths.push(lengths.at(-1)+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
export const CHAIN_LENGTH=lengths.at(-1),TOOTH_PITCH=CHAIN_LENGTH/G.toothCount;
export const positiveMod=(x,m)=>(x%m+m)%m;
export function chainPoint(distance){
 const s=positiveMod(distance,CHAIN_LENGTH);let lo=0,hi=lengths.length-1;
 while(lo+1<hi){const mid=(lo+hi)>>1;if(lengths[mid]<=s)lo=mid;else hi=mid;}
 const a=points[lo],b=points[hi],f=(s-lengths[lo])/(lengths[hi]-lengths[lo]);
 return{x:a[0]+(b[0]-a[0])*f,y:a[1]+(b[1]-a[1])*f,angle:Math.atan2(b[1]-a[1],b[0]-a[0])};
}
export function speedKeys(action,duration=1){
 if(action==='idle')return[[0,8*TOOTH_PITCH/duration],[duration,8*TOOTH_PITCH/duration]];
 if(action==='walk')return[[0,2*TOOTH_PITCH/duration],[duration,2*TOOTH_PITCH/duration]];
 if(action==='death')return[[0,160],[1.5,100],[2.7,0],[duration,0]];
 if(action==='saw-attack'||action==='saw-sweep')return[[0,140],[.1,230],[.3,620],[.7,620],[duration,160]];
 return[[0,160],[duration,160]];
}
export function sawMotion(action,time,duration=1){
 const keys=speedKeys(action,duration);let travel=0,speed=keys[0][1];const t=Math.max(0,Math.min(duration,time));
 for(let i=0;i<keys.length-1;i++){const[a,sa]=keys[i],[b,sb]=keys[i+1],dt=Math.max(0,Math.min(t,b)-a);if(dt<=0)break;const k=(sb-sa)/(b-a);travel+=sa*dt+k*dt*dt/2;speed=sa+k*dt;if(t<=b)break;}
 return{travel,speed,phase:positiveMod(travel,TOOTH_PITCH),wheelAngle:travel/(8*TOOTH_PITCH)*Math.PI*2};
}
export function advanceMotor(state,dt,target){
 const initial=Math.max(0,state.speed||0),goal=Math.max(0,target),acceleration=goal>=initial?1800:900;
 const ramp=Math.min(Math.max(0,dt),Math.abs(goal-initial)/acceleration),end=initial+Math.sign(goal-initial)*acceleration*ramp;
 state.travel=(state.travel||0)+(initial+end)*ramp/2+goal*Math.max(0,dt-ramp);state.speed=end;return state;
}
export function drawChainsaw(ctx,images,config,state={travel:0,speed:0}){
 ctx.save();ctx.translate(...config.origin);
 ctx.save();ctx.translate(...G.rear);ctx.rotate(Math.atan2(u[1],u[0]));
 // The rear sprocket and upper return disappear inside the motor case. Clip
 // continuously at its mouth so cutters emerge instead of popping on/off.
 ctx.beginPath();ctx.moveTo(CHAIN_PORTS.upperMouthAlong,-220);ctx.lineTo(L+240,-220);ctx.lineTo(L+240,240);ctx.lineTo(CHAIN_PORTS.lowerMouthAlong,240);ctx.lineTo(CHAIN_PORTS.lowerMouthAlong,0);ctx.lineTo(CHAIN_PORTS.upperMouthAlong,0);ctx.closePath();ctx.clip();
 ctx.rotate(-Math.atan2(u[1],u[0]));ctx.translate(-G.rear[0],-G.rear[1]);
 // Continuous rail behind the guide, plus actual moving chain links and cutters.
 ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.lineWidth=12;ctx.strokeStyle='#18151e';ctx.lineJoin='round';ctx.stroke();
 const travel=state.travel||0;let phase=positiveMod(travel,TOOTH_PITCH);if(phase<1e-8||TOOTH_PITCH-phase<1e-8)phase=0;
 for(let i=0;i<G.toothCount*2;i++){
  const p=chainPoint(i*TOOTH_PITCH/2+phase);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.fillStyle='#777180';ctx.strokeStyle='#211c28';ctx.lineWidth=3;
  ctx.beginPath();ctx.roundRect(-10,-5,20,10,4);ctx.fill();ctx.stroke();ctx.restore();
 }
 const tooth=images.get(config.tooth.file);
 for(let i=0;i<G.toothCount;i++){
  const p=chainPoint(i*TOOTH_PITCH+phase);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle-config.tooth.sourceAngle);ctx.drawImage(tooth,-config.tooth.anchor[0],-config.tooth.anchor[1]);ctx.restore();
 }
 // The original motor housing occludes the return path; the original blade
 // covers the roots. Neither housing nor hand rotates with the running chain.
 ctx.restore();
 // Fixed, thick motor-mouth collars mask the artificial clip seam. They sit
 // behind the source hand/housing, so cutters enter a solid port instead of
 // leaving a clipped white sliver floating beside the handle or thumb.
 ctx.save();ctx.translate(...G.rear);ctx.rotate(Math.atan2(u[1],u[0]));
 const port=(polygon)=>{ctx.beginPath();polygon.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fillStyle='#3d3342';ctx.strokeStyle='#17141c';ctx.lineWidth=6;ctx.lineJoin='round';ctx.fill();ctx.stroke();};
 port(CHAIN_PORTS.upper);port(CHAIN_PORTS.lower);
 ctx.fillStyle='#706373';ctx.beginPath();ctx.moveTo(247,-136);ctx.lineTo(301,-136);ctx.lineTo(312,-125);ctx.lineTo(247,-125);ctx.closePath();ctx.fill();
 ctx.fillStyle='#605363';ctx.beginPath();ctx.moveTo(177,122);ctx.lineTo(236,122);ctx.lineTo(246,111);ctx.lineTo(241,126);ctx.lineTo(233,130);ctx.lineTo(180,130);ctx.closePath();ctx.fill();
 ctx.restore();ctx.drawImage(images.get(config.shell.file),0,0);
 // Four identical rivets on an eight-pitch sprocket: looped PNG phases meet
 // without inventing a different wheel speed at the seam.
 let wheel=positiveMod(travel,2*TOOTH_PITCH);if(wheel<1e-8||2*TOOTH_PITCH-wheel<1e-8)wheel=0;const a=wheel/(8*TOOTH_PITCH)*Math.PI*2;
 ctx.save();ctx.translate(615,399);ctx.rotate(.18);ctx.scale(.68,1);ctx.fillStyle='#322b39';
 for(let i=0;i<4;i++){const t=a+i*Math.PI/2;ctx.beginPath();ctx.arc(17*Math.cos(t),17*Math.sin(t),2.8,0,Math.PI*2);ctx.fill();}ctx.restore();ctx.restore();
}
