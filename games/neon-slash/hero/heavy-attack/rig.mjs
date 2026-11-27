import {solveRig,point} from '../original-rig-model.js';
import {sourcePoses,layerOrder} from './motion-data.js';
export {layerOrder};
const D=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),AXIS=Math.atan2(-682,465);
const rot=(p,a)=>({x:p.x*Math.cos(a)-p.y*Math.sin(a),y:p.x*Math.sin(a)+p.y*Math.cos(a)});
const vec={right:[[27,115],[54,47]],left:[[-91,116],[115,80]]};
// Shape-preserving cubic: continuous velocity, without Catmull-Rom overshoot.
function curve(keys,t){
 if(t<=keys[0][0])return keys[0][1];if(t>=keys.at(-1)[0])return keys.at(-1)[1];
 const slopes=keys.slice(1).map((k,i)=>(k[1]-keys[i][1])/(k[0]-keys[i][0]));
 const tangent=i=>{if(i===0||i===keys.length-1)return 0;const a=slopes[i-1],b=slopes[i];if(a*b<=0)return 0;const h0=keys[i][0]-keys[i-1][0],h1=keys[i+1][0]-keys[i][0],w1=2*h1+h0,w2=h1+2*h0;return(w1+w2)/(w1/a+w2/b);};
 const i=keys.findIndex((k,i)=>i&&t<k[0])-1,[ta,a]=keys[i],[tb,b]=keys[i+1],h=tb-ta,u=(t-ta)/h;
 return(2*u**3-3*u*u+1)*a+(u**3-2*u*u+u)*h*tangent(i)+(-2*u**3+3*u*u)*b+(u**3-u*u)*h*tangent(i+1);
}
const sourceKeys=Object.fromEntries(Object.keys(sourcePoses[0]).map(k=>[k,sourcePoses.map((p,i)=>[i,i===40?sourcePoses[0][k]:p[k]])]));
// Shoulder-relative wrist path stays outside the tiny folded-arm singularity.
const path=[[0,-31,105],[4,-10,80],[7,-10,80],[10,-20,90],[11,-10,100],[12,25,130],[13,0,140],[14,-68,118],[20,-106,129],[28,-83,94],[34,-40,103],[40,-31,105]];
const hx=path.map(k=>[k[0],k[1]]),hy=path.map(k=>[k[0],k[2]]);
const torso=[[0,-1.56],[8,-4],[10,-2],[12,12],[14,24],[17,25],[22,18],[28,6],[34,0],[40,-1.56]];
const absoluteHead=[[0,7.5],[5,18],[8,6],[10,8],[12,17],[15,22],[20,16],[28,8],[34,6],[40,7.5]];
const height=[[0,24],[5,56],[8,25],[10,36],[12,110],[14,150],[17,125],[22,98],[28,57],[34,28],[40,24]];
const weaponKeys=[[0,sourcePoses[0].weapon],[4,2],[7,2],[9,3],[10,6],[11,20],[12,sourcePoses[12].weapon],[16,60],[20,52],[24,32.5],[28,11.8],[34,10],[40,sourcePoses[0].weapon]];
function arm(S,target,side){
 const[u,l]=vec[side],U=Math.hypot(...u),L=Math.hypot(...l),dx=target.x-S.x,dy=target.y-S.y,raw=Math.hypot(dx,dy),d=clamp(raw,Math.abs(U-L)+.1,U+L-.1),a=Math.atan2(dy,dx);
 const H={x:S.x+Math.cos(a)*d,y:S.y+Math.sin(a)*d},v=Math.acos(clamp((U*U+d*d-L*L)/(2*U*d),-1,1));
 // One anatomical branch throughout the entire clip; never select by nearest elbow.
 const upper=a+(side==='right'?-1:1)*v,E={x:S.x+U*Math.cos(upper),y:S.y+U*Math.sin(upper)};
 return {H,E,upper:upper-Math.atan2(u[1],u[0]),elbow:Math.atan2(H.y-E.y,H.x-E.x)-upper-Math.atan2(l[1],l[0])+Math.atan2(u[1],u[0])};
}
export function rigAt(time){
 const f=clamp(time*30,0,40),core=Object.fromEntries(Object.entries(sourceKeys).map(([k,v])=>[k,curve(v,f)]));
 core.body=curve(torso,f);core.head=curve(absoluteHead,f)-core.body;core.y=curve(height,f);core.weapon=curve(weaponKeys,f);
 Object.assign(core,{frontArm:0,frontElbow:0,backArm:0,backElbow:0,backWrist:0,frontKnee:0,backFootFacing:0,bladeYaw:0});
 const cm=new Map(solveRig(core).map(n=>[n.id,n])),R=cm.get('rightUpperArm').world,L=cm.get('leftUpperArm').world,root=(core.rootAngle??0)*D;
 const a=core.weapon*D+root,angle=a+AXIS,offset=rot({x:6,y:-18},a),supportA=a+8*D;
 const along=rot({x:96,y:0},angle),hand=rot({x:35,y:0},supportA),K={x:offset.x-along.x-hand.x,y:offset.y-along.y-hand.y};
 let H={x:R.x+curve(hx,f),y:R.y+curve(hy,f)};
 // Project the common hilt position into both native reach circles, rather than
 // separately clipping the support palm away from the handle.
 for(let i=0;i<24;i++){
  const dx=H.x-R.x,dy=H.y-R.y,d=Math.hypot(dx,dy),limit=184;
  if(d>limit){H.x=R.x+dx/d*limit;H.y=R.y+dy/d*limit;}
  const F={x:H.x+K.x,y:H.y+K.y},dxF=F.x-L.x,dyF=F.y-L.y,dF=Math.hypot(dxF,dyF),leftLimit=270;if(dF>leftLimit){H.x+=L.x+dxF/dF*leftLimit-F.x;H.y+=L.y+dyF/dF*leftLimit-F.y;}
 }
 const r=arm(R,H,'right'),G={x:r.H.x+offset.x,y:r.H.y+offset.y},held={x:G.x-along.x-hand.x,y:G.y-along.y-hand.y};
 const F=held;
 const l=arm(L,F,'left'),sa=supportA;
 const pose={...core,weapon:(a-root)/D,frontArm:(r.upper-(core.body*D+root))/D,frontElbow:r.elbow/D,backArm:(l.upper-(core.body*D+root))/D,backElbow:l.elbow/D,backWrist:(sa-root)/D};
 const nodes=solveRig(pose).map(n=>{const q={...n};delete q.mirrorX;delete q.projectedVertex;delete q.projectedQuad;return q;}),m=new Map(nodes.map(n=>[n.id,n]));
 for(const[side,key]of[['right','frontArm'],['left','backArm']])m.get(side+'Shoulder').world.a=(core.body+(core.rootAngle??0)+clamp(pose[key]*.15,-16,16))*D;
 const sword=m.get('sword');return {pose,nodes,layerOrder,blade:{grip:point(sword.world,0,0),tip:point(sword.world,465,-682)},measure:{frame:f,time:f/30,release:0,supportClamp:Math.hypot(l.H.x-F.x,l.H.y-F.y),gripMode:'rigid double grip throughout'}};
}
export const allFrames=Array.from({length:41},(_,i)=>rigAt(i/30));
