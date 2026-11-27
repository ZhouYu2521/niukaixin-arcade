// Perspective projection for the existing cutout arm and blade. No new pixels.
const rad=d=>d*Math.PI/180,add=(a,b)=>({x:a.x+b.x,y:a.y+b.y,z:a.z+b.z}),mul=(a,s)=>({x:a.x*s,y:a.y*s,z:a.z*s});
const vec=(a,b)=>({x:b.x-a.x,y:b.y-a.y,z:0}),length=v=>Math.hypot(v.x,v.y,v.z),zero={upper:0,fore:0,yaw:0,roll:0};
export const CAMERA={distance:5000,center:[0,0]};
export function project3D(p){const k=CAMERA.distance/(CAMERA.distance-p.z);return {x:p.x*k,y:CAMERA.center[1]+(p.y-CAMERA.center[1])*k};}
function basis(axis,pitch,roll=0){const r=rad(pitch),q=rad(roll),n=length(axis),u={x:axis.x/n,y:axis.y/n,z:0},v={x:-u.y,y:u.x,z:0},U={x:u.x*Math.cos(r),y:u.y*Math.cos(r),z:Math.sin(r)},normal={x:-u.x*Math.sin(r),y:-u.y*Math.sin(r),z:Math.cos(r)},V=add(mul(v,Math.cos(q)),mul(normal,Math.sin(q)));return {u,v,U,V};}
function rotateXY(v,b){return add(mul(b.U,v.x*b.u.x+v.y*b.u.y),mul(b.V,v.x*b.v.x+v.y*b.v.y));}
export function depthTrackFor(clip){
 if(clip.depthTrack)return clip.depthTrack;
 const hits=clip.hits??(clip.contactPart==='sword'?[{time:clip.hitTime}]:[]);if(!hits.length||clip.hideWeapon)return [];
 const keys=[[0,zero]];
 for(const [i,h]of hits.entries()){
  const start=Math.max(keys.at(-1)[0]+.001,h.time-.3),pre=Math.max(start+.001,h.time-.11),post=Math.min(h.time+.14,clip.duration-.12),recover=Math.min(hits[i+1]?.time-.31??clip.duration,clip.duration-.01);
  keys.push([start,zero],[pre,{upper:-12,fore:-20,yaw:-54,roll:52}],[h.time,{upper:10,fore:22,yaw:14,roll:-12}],[post,{upper:15,fore:30,yaw:53,roll:58}]);if(recover>post)keys.push([recover,zero]);
 }
 if(keys.at(-1)[0]<clip.duration)keys.push([clip.duration,zero]);return keys;
}
export function sampleDepth(clip,time){
 const keys=depthTrackFor(clip);if(!keys.length)return zero;const t=Math.max(0,Math.min(time,clip.duration));let i=keys.findIndex((k,i)=>i>0&&t<=k[0]);if(i<0)i=keys.length-1;
 const [ta,pa]=keys[i-1],[tb,pb]=keys[i],f=Math.max(0,Math.min(1,(t-ta)/(tb-ta))),e=f*f*(3-2*f);return Object.fromEntries(Object.keys(zero).map(k=>[k,(pa[k]??0)+((pb[k]??0)-(pa[k]??0))*e]));
}
export function projectWeaponRig(nodes,depth=zero){
 const map=new Map(nodes.map(n=>[n.id,n])),S=map.get('rightUpperArm').world,E=map.get('rightForearm').world,H=map.get('rightHand').world,G=map.get('sword').world;
 const upper=basis(vec(S,E),depth.upper),fore=basis(vec(E,H),depth.fore),s3={x:S.x,y:S.y,z:0},e3=add(s3,mul(upper.U,length(vec(S,E)))),h3=add(e3,mul(fore.U,length(vec(E,H))));
 const bladeAxis={x:Math.cos(G.a)*465-Math.sin(G.a)*-682,y:Math.sin(G.a)*465+Math.cos(G.a)*-682,z:0};
 const hand=basis(bladeAxis,depth.fore*.7+depth.yaw*.3,depth.roll*.35),g3=add(h3,rotateXY(vec(H,G),hand)),blade=basis(bladeAxis,depth.yaw,depth.roll);
 const surfaces={rightUpperArm:[s3,upper],rightForearm:[e3,fore],rightHand:[h3,hand],sword:[g3,blade]};
 const projectLocal=(node,anchor,b,x,y)=>{const v={x:Math.cos(node.world.a)*x-Math.sin(node.world.a)*y,y:Math.sin(node.world.a)*x+Math.cos(node.world.a)*y,z:0};return project3D(add(anchor,rotateXY(v,b)));};
 const active=Object.values(depth).some(v=>Math.abs(v)>.00001);
 const projected=nodes.map(n=>{
  if(!surfaces[n.id])return n;const [anchor,b]=surfaces[n.id],pos=project3D(anchor);
  if(!active)return n;
  const vertex=(u,v)=>projectLocal(n,anchor,b,n.w*(u-n.ax),n.h*(v-n.ay));
  return {...n,world:{...n.world,...pos},depthZ:anchor.z,bladeDepth:n.id==='sword'?(g3.z+add(g3,mul(blade.U,length(bladeAxis))).z)/2:undefined,projectedVertex:vertex,projectedQuad:[[0,0],[1,0],[1,1],[0,1]].map(([u,v])=>vertex(u,v))};
 });
 const sword=map.get('sword'),bladePoint=(x,y)=>projectLocal(sword,g3,blade,x,y);
 return {nodes:projected,blade:{grip:project3D(g3),tip:bladePoint(465,-682),guard:bladePoint(40,-62)},joints3D:{shoulder:s3,elbow:e3,hand:h3,grip:g3,tip:add(g3,mul(blade.U,length(bladeAxis)))},sourceLengths:[length(vec(S,E)),length(vec(E,H))]};
}
function triangle(ctx,image,uv,p){
 const [a,b,c]=uv,[A,B,C]=p,den=a.x*(b.y-c.y)+b.x*(c.y-a.y)+c.x*(a.y-b.y);if(Math.abs(den)<1e-8)return;
 const area=(B.x-A.x)*(C.y-A.y)-(B.y-A.y)*(C.x-A.x);if(Math.abs(area)<.005)return;
 const coefficient=values=>[(values[0]*(b.y-c.y)+values[1]*(c.y-a.y)+values[2]*(a.y-b.y))/den,(values[0]*(c.x-b.x)+values[1]*(a.x-c.x)+values[2]*(b.x-a.x))/den,(values[0]*(b.x*c.y-c.x*b.y)+values[1]*(c.x*a.y-a.x*c.y)+values[2]*(a.x*b.y-b.x*a.y))/den];
 const [ax,cx,ex]=coefficient(p.map(q=>q.x)),[by,dy,fy]=coefficient(p.map(q=>q.y));
 // Overlap texture triangles slightly so antialiasing does not expose a grid
 // of unpainted seams on the bright blade at the preview's small scale.
 const center={x:(A.x+B.x+C.x)/3,y:(A.y+B.y+C.y)/3},expanded=[A,B,C].map(p=>{const dx=p.x-center.x,dy=p.y-center.y,n=Math.hypot(dx,dy)||1;return {x:p.x+dx/n*2,y:p.y+dy/n*2};});
 ctx.save();ctx.beginPath();expanded.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.clip();ctx.transform(ax,by,cx,dy,ex,fy);ctx.drawImage(image,0,0);ctx.restore();
}
export function drawProjectedSprite(ctx,image,node,alpha=1){
 const cols=2,rows=node.id==='sword'?8:3;ctx.save();ctx.globalAlpha*=alpha;
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
  const uv=[[col/cols,row/rows],[(col+1)/cols,row/rows],[(col+1)/cols,(row+1)/rows],[col/cols,(row+1)/rows]],p=uv.map(([u,v])=>node.projectedVertex(u,v)),pixels=uv.map(([u,v])=>({x:u*image.width,y:v*image.height}));
  triangle(ctx,image,[pixels[0],pixels[1],pixels[2]],[p[0],p[1],p[2]]);triangle(ctx,image,[pixels[0],pixels[2],pixels[3]],[p[0],p[2],p[3]]);
 }ctx.restore();
}
