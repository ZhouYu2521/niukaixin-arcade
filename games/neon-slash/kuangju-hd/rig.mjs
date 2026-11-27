import{drawChainsaw,sawMotion}from'./chainsaw.mjs?v=chainsaw-20261022-r4';
export const rotate=(p,a)=>[p[0]*Math.cos(a)-p[1]*Math.sin(a),p[0]*Math.sin(a)+p[1]*Math.cos(a)];
export function point(n,p){const d=rotate([p[0]-n.pivot[0],p[1]-n.pivot[1]],n.a);return[n.x+d[0],n.y+d[1]];}
export function solveRig(rig,pose){
 const map=new Map(),root={id:'root',pivot:rig.anchor,x:rig.anchor[0]+(pose.root?.x||0),y:rig.anchor[1]+(pose.root?.y||0),a:pose.root?.a||0};map.set('root',root);
 const compute=(n,parent)=>{const d=rotate([n.pivot[0]-parent.pivot[0],n.pivot[1]-parent.pivot[1]],parent.a);n.x=parent.x+d[0];n.y=parent.y+d[1];n.a=parent.a+(pose.angles[n.id]||0);n.z=pose.depth?.[n.id]??n.z;};
 const pending=rig.parts.map(p=>({...p}));while(pending.length){const before=pending.length;for(let i=pending.length-1;i>=0;i--){const n=pending[i],parent=map.get(n.parent);if(parent){compute(n,parent);map.set(n.id,n);pending.splice(i,1);}}if(before===pending.length)throw Error('Invalid rig hierarchy');}
 const children=id=>{for(const n of map.values())if(n.parent===id){compute(n,map.get(id));children(n.id);}};
 for(const side of['L','R'])if(pose.feet?.[side]){
  const u=map.get('thigh'+side),k=map.get('shin'+side),end=map.get('foot'+side),target=pose.feet[side];
  const v1=[k.pivot[0]-u.pivot[0],k.pivot[1]-u.pivot[1]],v2=[end.pivot[0]-k.pivot[0],end.pivot[1]-k.pivot[1]],l1=Math.hypot(...v1),l2=Math.hypot(...v2),dx=target[0]-u.x,dy=target[1]-u.y,d=Math.max(Math.abs(l1-l2)+.0001,Math.min(Math.hypot(dx,dy),l1+l2-.0001));
  const direction=Math.atan2(dy,dx),bend=pose.kneeBend?.[side]??(side==='R'?1:-1),a=direction+bend*Math.acos(Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d))));
  u.a=a-Math.atan2(v1[1],v1[0]);pose=structuredClone(pose);pose.angles[u.id]=u.a-map.get(u.parent).a;children(u.id);
  const kb=Math.atan2(target[1]-k.y,target[0]-k.x)-Math.atan2(v2[1],v2[0]);pose.angles[k.id]=kb-u.a;compute(k,u);children(k.id);
  pose.angles[end.id]=(pose.footAngles?.[side]||0)-k.a;compute(end,k);children(end.id);
 }
 for(const side of['L','R'])if(pose.hands?.[side]){
  const u=map.get('upperArm'+side),k=map.get('forearm'+side),end=map.get(side==='R'?'sawGrip':'pincerUpper'),target=pose.hands[side];
  const v1=[k.pivot[0]-u.pivot[0],k.pivot[1]-u.pivot[1]],v2=[end.pivot[0]-k.pivot[0],end.pivot[1]-k.pivot[1]],l1=Math.hypot(...v1),l2=Math.hypot(...v2),dx=target[0]-u.x,dy=target[1]-u.y,d=Math.max(Math.abs(l1-l2)+.001,Math.min(Math.hypot(dx,dy),l1+l2-.001));
  const dir=Math.atan2(dy,dx),delta=Math.acos(Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d)))),candidates=[dir+delta,dir-delta];
  candidates.sort((a,b)=>Math.hypot(u.x+l1*Math.cos(a)-k.x,u.y+l1*Math.sin(a)-k.y)-Math.hypot(u.x+l1*Math.cos(b)-k.x,u.y+l1*Math.sin(b)-k.y));
  const fixed=new Map([...map.values()].filter(n=>n.parent===k.id).map(n=>[n.id,n.a]));
  pose=structuredClone(pose);u.a=candidates[0]-Math.atan2(v1[1],v1[0]);pose.angles[u.id]=u.a-map.get(u.parent).a;children(u.id);
  pose.angles[k.id]=Math.atan2(target[1]-k.y,target[0]-k.x)-Math.atan2(v2[1],v2[0])-u.a;compute(k,u);children(k.id);
  for(const[id,absolute]of fixed){const n=map.get(id);pose.angles[id]=absolute-k.a;compute(n,k);children(n.id);}
 }
 return map;
}
export function drawRig(ctx,rig,images,pose,{skeleton=false,repairs=true,chainsaw=null,mechanisms=true}={}){
 const nodes=solveRig(rig,pose);
 for(const n of [...nodes.values()].filter(n=>n.id!=='root').sort((a,b)=>a.z-b.z)){
  ctx.save();ctx.translate(n.x,n.y);ctx.rotate(n.a);ctx.translate(-n.pivot[0],-n.pivot[1]);
  if(repairs)for(const b of rig.backings||[])if(b.id===n.id)ctx.drawImage(images.get(b.file),b.x0,b.y0);
  if(n.id==='sawGrip'&&mechanisms&&rig.mechanisms?.chainsaw&&images.has(rig.mechanisms.chainsaw.shell.file)){
   const actions={'RA-KAT-014':'idle','RA-KAT-001':'walk','RA-KAT-023':'saw-attack','RA-KAT-024':'saw-sweep','RA-KAT-026':'hit','RA-KAT-033':'death'};
   drawChainsaw(ctx,images,rig.mechanisms.chainsaw,chainsaw||sawMotion(actions[pose.reference?.sourceClip]||'idle',pose.time||0,pose.mechanismDuration||3));
  }else if(n.file)ctx.drawImage(images.get(n.file),n.x0,n.y0);ctx.restore();
 }
 if(skeleton){ctx.lineWidth=3;for(const n of nodes.values())if(n.id!=='root'){const p=nodes.get(n.parent);ctx.strokeStyle=n.id.endsWith('R')||n.id==='sawGrip'?'#fc604d':'#12cce0';ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(n.x,n.y);ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(n.x,n.y,4,0,Math.PI*2);ctx.fill();}}
 return nodes;
}
