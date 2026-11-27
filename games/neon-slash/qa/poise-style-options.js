// Isolated proposals: uses real game art and HP renderer; no save or combat imports.
import {Renderer} from '../renderer.js';
import {drawEnemyBars,enemyBarPosition} from '../enemy-bars.js';
export const OPTIONS=[
 {name:'A · 碎裂韧性条',note:'条体断开，碎片轻颤；青色细线逐渐恢复'},
 {name:'B · 裂盾标记',note:'血条旁出现裂盾；外圈显示剩余时间'},
 {name:'C · 肩侧电弧',note:'肩侧间歇漏电，表现装甲失稳'},
 {name:'D · 脚下断环',note:'脚下玫红断环慢转，恢复时逐渐闭合'},
];
export const SIZE={width:1080,height:960};
const cyan='#82f5ff',pink='#ff66bb';
function line(c,points,color=pink,width=2){c.strokeStyle=color;c.lineWidth=width;c.lineJoin='bevel';c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
function emptyBar(c,x,y,progress){
 c.fillStyle='#102839';c.fillRect(x-42,y,84,3);
 c.fillStyle='#6e315e';c.fillRect(x-42,y,84,1);
 c.fillStyle=cyan;c.fillRect(x-42,y+4,84*progress,1);
}
export function drawOption(c,index,e,time,behind=false){
 const {x,y}=enemyBarPosition(e),barY=y+11,progress=Math.min(1,Math.max(0,time/10));
 c.save();c.shadowColor=pink;c.shadowBlur=5;c.lineCap='round';
 if(behind){
  if(index===3){
   c.translate(e.x,e.y+3);c.scale(1,.28);c.lineWidth=4;
   c.strokeStyle='#582b53';c.beginPath();c.ellipse(0,0,66,66,0,0,Math.PI*2);c.stroke();
   for(let k=0;k<4;k++){let a=time*.35+k*Math.PI/2;c.strokeStyle=pink;c.beginPath();c.arc(0,0,66,a,a+.91+progress*.5);c.stroke();}
   c.strokeStyle=cyan;c.lineWidth=2;c.beginPath();c.arc(0,0,59,-Math.PI/2,-Math.PI/2+progress*Math.PI*2);c.stroke();
  }
  c.restore();return;
 }
 emptyBar(c,x,barY,progress);
 if(index===0){
  // Visible gaps and a small displacement distinguish depletion from a full bar.
  for(let k=0;k<5;k++){
   const left=x-42+k*18,offset=Math.sin(time*6+k*2)*1.2;
   c.fillStyle=k%2?pink:'#c74b99';c.fillRect(left,barY+offset,12,2);
   if(k===1||k===3)line(c,[[left+6,barY+6],[left+9,barY+9]],'#ffb5dd',1);
  }
 }else if(index===1){
  c.translate(x+60,barY-1);
  c.strokeStyle='#603750';c.lineWidth=1.5;c.beginPath();c.arc(0,0,13,0,Math.PI*2);c.stroke();
  c.strokeStyle=cyan;c.beginPath();c.arc(0,0,13,-Math.PI/2,-Math.PI/2+(1-progress)*Math.PI*2);c.stroke();
  line(c,[[-2,-8],[-8,-5],[-7,3],[-2,8]],pink,1.8);
  line(c,[[2,-8],[8,-5],[7,3],[2,8]],pink,1.8);
  line(c,[[1,-6],[-2,-1],[2,1],[-1,6]],'#ffe0f3',1.4);
 }else if(index===2){
  const top=e.y-161;
  for(const sign of [-1,1]){
   const phase=time*5+(sign+1)*1.2,offset=Math.sin(phase*2)*4;
   c.globalAlpha=.45+.45*Math.pow(Math.sin(phase),2);
   line(c,[[e.x+sign*64,top-8],[e.x+sign*75,top+3+offset],[e.x+sign*68,top+11],[e.x+sign*81,top+24]],cyan,2);
   line(c,[[e.x+sign*78,top+31],[e.x+sign*72,top+38]],pink,1.5);
  }
 }
 c.restore();
}
export function drawComparison(c,assets,time=2.8){
 c.clearRect(0,0,1080,960);c.fillStyle='#07101d';c.fillRect(0,0,1080,960);
 c.font='bold 26px "QA Chinese","PingFang SC",sans-serif';c.fillStyle='#e4f7ff';c.textAlign='left';c.fillText('破韧状态 · 四套无文字方案',32,43);
 c.font='14px "QA Chinese","PingFang SC",sans-serif';c.fillStyle='#89a7bb';c.fillText('同一怪物 / 同一血量 / 原素材与比例保留 / 仅特效方案预览',32,72);
 OPTIONS.forEach((option,index)=>{
  const left=20+(index%2)*530,top=95+Math.floor(index/2)*425;
  c.save();c.beginPath();c.roundRect(left,top,510,407,12);c.clip();
  const g=c.createLinearGradient(left,top,left,top+407);g.addColorStop(0,'#102238');g.addColorStop(1,'#0c1729');c.fillStyle=g;c.fillRect(left,top,510,407);
  c.strokeStyle='#183448';c.lineWidth=1;
  for(let k=0;k<5;k++){c.beginPath();c.moveTo(left,top+300+k*26);c.lineTo(left+510,top+300+k*26);c.stroke();}
  c.font='bold 21px "QA Chinese","PingFang SC",sans-serif';c.fillStyle=index===0?cyan:'#e4f3ff';c.fillText(option.name,left+22,top+32);
  c.font='13px "QA Chinese","PingFang SC",sans-serif';c.fillStyle='#90a9bd';c.fillText(option.note,left+22,top+59);
  const e={type:'pipe',action:'walk',t:0,x:left+250,y:top+355,facing:assets.atlas.pipe.baseFacing,hp:64,maxHP:100,toughness:0,toughnessMax:3,toughnessRecovery:10-time,held:0,flash:0,deadTime:0};
  c.fillStyle='#030a1490';c.beginPath();c.ellipse(e.x,e.y+3,55,10,0,0,Math.PI*2);c.fill();
  drawOption(c,index,e,time,true);
  Renderer.prototype.drawMob.call({ctx:c,...assets,enemyHealthBars:{sample:()=>({alpha:0})}},e,{camera:0});
  // Clip only the existing poise presentation. HP remains the exact game renderer.
  const bar=enemyBarPosition(e);c.save();c.beginPath();c.rect(left,top,510,bar.y+8-top);c.clip();drawEnemyBars(c,{...e,toughness:1},bar.x,bar.y);c.restore();
  drawOption(c,index,e,time);
  c.font='12px "QA Chinese","PingFang SC",sans-serif';c.fillStyle='#587f98';c.fillText('无状态文字 · 10 秒后恢复',left+22,top+389);
  c.restore();
 });
}
