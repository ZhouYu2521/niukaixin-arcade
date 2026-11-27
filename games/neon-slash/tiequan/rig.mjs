const rotate=([x,y],a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const contour=(rig,n)=>[...rig.contours[n.id],...(rig.backings?.find(b=>b.id===n.id)?.contour??[])];
export function point(node,p){const v=rotate(sub(p,node.pivot),node.a);return [node.x+v[0],node.y+v[1]];}
export function solveRig(rig,pose){
 const map=new Map(),root={id:'root',parent:null,pivot:rig.anchor,x:rig.anchor[0]+pose.root.x,y:rig.anchor[1]+pose.root.y,a:pose.root.a};map.set('root',root);
 const compute=(n,par)=>{const v=rotate(sub(n.pivot,par.pivot),par.a);n.x=par.x+v[0];n.y=par.y+v[1];n.a=par.a+(pose.angles[n.id]??0);n.opacity=n.view==='rear'?(pose.rearView??0):n.view==='front'?1-(pose.rearView??0):1;if(pose.depth?.[n.id]!=null)n.z=pose.depth[n.id];};
 const pending=rig.parts.map(p=>({...p}));
 while(pending.length){const before=pending.length;for(let i=pending.length-1;i>=0;i--){const n=pending[i],parent=map.get(n.parent);if(!parent)continue;compute(n,parent);map.set(n.id,n);pending.splice(i,1);}if(pending.length===before)throw Error('Invalid boss hierarchy');}
 const descendants=id=>{for(const n of map.values())if(n.parent===id){compute(n,map.get(id));descendants(n.id);}};
 const solveLimb=(upper,lower,tip,off)=>{
  const u=map.get(upper),k=map.get(lower),end=map.get(tip),v1=sub(k.pivot,u.pivot),v2=sub(end.pivot,k.pivot),l1=Math.hypot(...v1),l2=Math.hypot(...v2);
  const target=[end.pivot[0]+off.x,end.pivot[1]+off.y];
  if(Number.isFinite(off.floor)){const lowest=Math.max(...rig.contours[tip].map(p=>rotate(sub(p,end.pivot),off.angle??pose.root.a)[1]));target[1]=off.floor-lowest;}
  const d=[target[0]-u.x,target[1]-u.y],dist=Math.hypot(...d),D=Math.max(Math.abs(l1-l2)+.001,Math.min(l1+l2-.001,dist)),sign=Math.sign(v1[0]*v2[1]-v1[1]*v2[0])||1;
  const a=Math.atan2(d[1],d[0])-sign*Math.acos(Math.max(-1,Math.min(1,(l1*l1+D*D-l2*l2)/(2*l1*D))));
  u.a=a-Math.atan2(v1[1],v1[0]);const v=rotate(v1,u.a);k.x=u.x+v[0];k.y=u.y+v[1];
  const tx=u.x+d[0]*D/(dist||1),ty=u.y+d[1]*D/(dist||1);k.a=Math.atan2(ty-k.y,tx-k.x)-Math.atan2(v2[1],v2[0]);end.x=tx;end.y=ty;end.a=off.angle??pose.root.a;descendants(end.id);
 };
 if(pose.feet)for(const side of ['L','R'])if(pose.feet[side])solveLimb('thigh'+side,'shin'+side,'foot'+side,pose.feet[side]);
 if(pose.hands?.R)solveLimb('upperArmR','forearmR','gauntletR',pose.hands.R);
 if(pose.hands?.L&&map.has('upperArmL'))solveLimb('upperArmL','forearmL','gauntletL',pose.hands.L);
 const nodes=[...map.values()];
 // A falling body settles against measured alpha contours, not PNG rectangles.
 if(pose.settle){let bottom=-Infinity;for(const n of nodes)if(n.file)for(const p of contour(rig,n))bottom=Math.max(bottom,point(n,p)[1]);const dy=rig.anchor[1]-bottom;for(const n of nodes)n.y+=dy;}
 return nodes;
}
export function socket(rig,nodes,name){const s=rig.sockets[name];if(!s)throw Error('Unknown socket '+name);return point(nodes.find(n=>n.id===s.part),s.point);}
export function bounds(rig,nodes){let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;for(const n of nodes)if(n.file&&n.opacity!==0)for(const p of contour(rig,n)){const [x,y]=point(n,p);left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y);}return {left,top,right,bottom};}
export function drawRig(ctx,rig,images,nodes,{bones=false,part=null,ghost=false,repairs=true}={}){
 if(repairs)for(const b of rig.backings??[]){const n=nodes.find(n=>n.id===b.id),image=images['backing:'+b.id];if(!image||!n)continue;ctx.save();ctx.globalAlpha*=n.opacity??1;if(part&&n.id!==part)ctx.globalAlpha*=ghost?.12:0;ctx.translate(n.x,n.y);ctx.rotate(n.a);ctx.drawImage(image,b.x0-n.pivot[0],b.y0-n.pivot[1]);ctx.restore();}
 for(const n of nodes.filter(n=>n.file).sort((a,b)=>a.z-b.z)){
  ctx.save();ctx.globalAlpha*=n.opacity??1;if(part&&n.id!==part)ctx.globalAlpha*=ghost?.12:0;ctx.translate(n.x,n.y);ctx.rotate(n.a+(n.skinAngle??0));const skinPivot=n.skinPivot??n.pivot;ctx.drawImage(images[n.id],n.x0-skinPivot[0],n.y0-skinPivot[1]);ctx.restore();
 }
 if(bones){const map=new Map(nodes.map(n=>[n.id,n]));ctx.save();ctx.strokeStyle='#79fff1';ctx.fillStyle='#fff0a0';ctx.lineWidth=3;for(const n of nodes)if(n.parent){const p=map.get(n.parent);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(n.x,n.y);ctx.stroke();ctx.beginPath();ctx.arc(n.x,n.y,7,0,Math.PI*2);ctx.fill();}ctx.restore();}
}
