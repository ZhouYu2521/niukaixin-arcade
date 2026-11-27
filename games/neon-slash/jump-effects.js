import {PARTS} from './hero/original-rig-parts.js';
import {point} from './hero/original-rig-model.js';
import {jumpJetStrength} from './player-jump.js?v=jump-hover-16';
export function jumpJetSockets(q){return ['leftFoot','rightFoot'].map(id=>{const part=PARTS.find(p=>p.id===id),node=q.nodes.find(n=>n.id===id);return point(node.world,part.x+part.w*.5-part.pivot[0],part.y+part.h-part.pivot[1]-3);});}
// 使用连续曲线和透明渐变，喷口在当前足底，所有细节随动画时间确定性流动。
function plume(c,width,length,bend){
 c.beginPath();c.moveTo(-width,0);
 c.bezierCurveTo(-width*1.1,length*.24,bend-width*.38,length*.7,bend,length);
 c.bezierCurveTo(bend+width*.38,length*.7,width*1.1,length*.24,width,0);c.closePath();
}
export function drawJumpJets(c,b,q){
 const strength=jumpJetStrength(b);if(strength<=0||b.action?.id==='flyingSlash')return;
 const time=b.jumpTime??0;
 for(const [i,p]of jumpJetSockets(q).entries()){
  const pulse=1+Math.sin(time*49+i*2)*.045+Math.sin(time*87+i)*.025,
   length=(55+200*strength)*pulse,width=13+15*strength,bend=Math.sin(time*24+i*2)*width*.16;
  c.save();c.translate(p.x,p.y);c.globalCompositeOperation='lighter';
  // 喷口附近柔和蓝晕，不用硬三角覆盖足部轮廓。
  const halo=c.createRadialGradient(0,30,3,0,30,95);
  halo.addColorStop(0,'#8ceeff88');halo.addColorStop(.32,'#42bcff44');halo.addColorStop(1,'#258bff00');
  c.globalAlpha=.35+.35*strength;c.fillStyle=halo;c.fillRect(-95,-65,190,190);
  const outer=c.createLinearGradient(0,0,0,length);
  outer.addColorStop(0,'#c2faffaa');outer.addColorStop(.18,'#5edaffaa');outer.addColorStop(.58,'#238bff44');outer.addColorStop(1,'#258bff00');
  c.globalAlpha=.5+.35*strength;c.fillStyle=outer;c.shadowColor='#46bfff';c.shadowBlur=15;plume(c,width*1.4,length*1.12,bend);c.fill();c.shadowBlur=0;
  const flame=c.createLinearGradient(0,0,0,length);
  flame.addColorStop(0,'#efffff');flame.addColorStop(.18,'#a4f3ffef');flame.addColorStop(.48,'#52ccff99');flame.addColorStop(1,'#318fff00');
  c.fillStyle=flame;plume(c,width*.8,length,bend);c.fill();
  const core=c.createLinearGradient(0,0,0,length*.62);
  core.addColorStop(0,'#ffffff');core.addColorStop(.35,'#dfffffdd');core.addColorStop(1,'#90e8ff00');
  c.fillStyle=core;plume(c,width*.31,length*.62,bend*.45);c.fill();
  // 推力节环沿尾焰向下流动，逐渐变宽、透明。
  c.lineWidth=2.5;c.lineCap='round';
  for(let n=0;n<3;n++){
   const f=(time*2.5+n/3+i*.17)%1,y=12+f*length*.73,rx=width*(.55-.35*f);
   c.globalAlpha=(1-f)*.24*strength;c.strokeStyle='#c5f7ff';c.beginPath();c.ellipse(bend*f,y,rx,3+f*3,0,0,Math.PI);c.stroke();
  }
  // 细小离散尾迹使用柔边短线，不生成长条方块。
  for(let n=0;n<9;n++){
   const f=(time*(1.4+n*.077)+n*.618+i*.29)%1,side=n%2?1:-1,
    x=side*width*(.3+f*.85)+Math.sin(n*12.7+i)*width*.28,y=length*(.24+f*.95);
   c.globalAlpha=(1-f)**2*.55*strength;c.strokeStyle=n%3?'#74dbff':'#e5fcff';c.lineWidth=1.8+(n%3)*.5;
   c.beginPath();c.moveTo(x,y);c.lineTo(x+side*f*3,y+4+7*(1-f));c.stroke();
  }
  c.globalAlpha=.65+.3*strength;c.fillStyle='#e3ffff';c.shadowColor='#75eaff';c.shadowBlur=9;
  c.beginPath();c.ellipse(0,1,width*.65,4,0,0,Math.PI*2);c.fill();c.restore();
 }
}
