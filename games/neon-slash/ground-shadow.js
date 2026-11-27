// Shared ground-plane shadow for characters, enemies and props. Never scales the art.
function softEllipse(ctx,x,y,rx,ry,opacity){
 ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
 const gradient=ctx.createRadialGradient(0,0,0,0,0,1);
 gradient.addColorStop(0,`rgba(2,6,19,${opacity})`);
 gradient.addColorStop(.45,`rgba(2,6,19,${opacity*.72})`);
 gradient.addColorStop(.78,`rgba(2,6,19,${opacity*.3})`);
 gradient.addColorStop(1,'rgba(2,6,19,0)');
 ctx.fillStyle=gradient;ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.fill();ctx.restore();
}
export function footContacts(nodes,scale,facing=1){
 return nodes.filter(n=>n.id==='leftFoot'||n.id==='rightFoot').map(n=>{
  const x=n.w*(.5-n.ax),y=n.h*(1-n.ay),a=n.world.a;
  const groundY=(n.world.y+Math.sin(a)*x+Math.cos(a)*y)*scale;
  return {x:(n.world.x+Math.cos(a)*x-Math.sin(a)*y)*scale*facing,
   lift:Math.max(0,-groundY-5),radius:Math.min(30,n.w*scale*.42)};
 });
}
export function drawGroundShadow(ctx,{x,y,radiusX=64,radiusY=14,opacity=.52,contacts=[]}){
 const center=contacts.length?contacts.reduce((sum,foot)=>sum+foot.x,0)/contacts.length:0;
 const spread=contacts.length?Math.max(...contacts.map(foot=>Math.abs(foot.x-center)+foot.radius))+12:radiusX;
 softEllipse(ctx,x+center,y,Math.max(radiusX,spread),radiusY,opacity);
 for(const foot of contacts){
  const strength=Math.exp(-foot.lift/24),size=1+Math.min(foot.lift,60)/120;
  softEllipse(ctx,x+foot.x,y,foot.radius*size,6*size,.72*strength);
 }
}
