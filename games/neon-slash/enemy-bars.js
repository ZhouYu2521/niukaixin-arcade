import {drawEnemyToughnessBar} from './enemy-toughness.js?v=minion-poise-minus1-1-boss-poise20-38';
import {enemyDisplay} from './enemy-display.js';
export const ENEMY_BAR_LAYOUT=Object.freeze({normalWidth:84,bossWidth:166,healthHeight:6,toughnessOffset:11});
export function enemyBarPosition(e,camera=0){return {x:e.x-camera,y:e.y-enemyDisplay(e.type,e.boss).barOffset-(e.held>0?85:0)};}
export function enemyDamageNumberCeiling(e){return enemyBarPosition(e).y+ENEMY_BAR_LAYOUT.toughnessOffset+3+8;}
function cutRect(c,x,y,w,h,cut=2){
 c.beginPath();c.moveTo(x+cut,y);c.lineTo(x+w-cut,y);c.lineTo(x+w,y+cut);c.lineTo(x+w,y+h-cut);c.lineTo(x+w-cut,y+h);c.lineTo(x+cut,y+h);c.lineTo(x,y+h-cut);c.lineTo(x,y+cut);c.closePath();
}
export function drawEnemyBars(c,e,x,y,health){
 const alpha=health?.alpha??(e.hp>0?1:0);if(alpha<=0)return;
 const width=e.boss?ENEMY_BAR_LAYOUT.bossWidth:ENEMY_BAR_LAYOUT.normalWidth,left=x-width/2,hp=Math.max(0,Math.min(1,health?.ratio??e.hp/e.maxHP)),fill=width*hp;
 const trail=width*Math.max(hp,Math.min(1,health?.trailRatio??hp));
 c.save();c.globalAlpha*=alpha;c.shadowBlur=0;
 // Floating luminous tracks, with no heavy shared metal frame.
 const color=e.mark>0?['#a54aff','#e799ff']:e.boss?['#ff7048','#ffc264']:['#ff278b','#ff77bd'];
 cutRect(c,left-1,y-1,width+2,ENEMY_BAR_LAYOUT.healthHeight+2,1.5);c.fillStyle='#080f20e8';c.fill();
 c.strokeStyle=e.mark>0?'#be69ff88':e.boss?'#ff965988':'#ff4ca088';c.lineWidth=.8;c.stroke();
 c.fillStyle='#30152e';c.fillRect(left,y,width,ENEMY_BAR_LAYOUT.healthHeight);
 if(trail>fill+.05){
  c.save();cutRect(c,left,y,width,ENEMY_BAR_LAYOUT.healthHeight,1.5);c.clip();
  c.fillStyle='#edf6ff';c.fillRect(left+fill,y,trail-fill,ENEMY_BAR_LAYOUT.healthHeight);
  c.fillStyle='#ffffff';c.fillRect(left+fill,y,trail-fill,1);c.fillRect(left+trail-1,y+1,1,ENEMY_BAR_LAYOUT.healthHeight-2);c.restore();
 }
 if(fill>0){c.save();c.shadowColor=color[0];c.shadowBlur=2.5;c.fillStyle=color[0];c.fillRect(left,y,fill,ENEMY_BAR_LAYOUT.healthHeight);c.restore();}
 c.save();cutRect(c,left,y,width,ENEMY_BAR_LAYOUT.healthHeight,1.5);c.clip();
 const gradient=c.createLinearGradient(left,y,left+width,y);gradient.addColorStop(0,color[0]);gradient.addColorStop(1,color[1]);
 c.fillStyle=gradient;c.fillRect(left,y,fill,ENEMY_BAR_LAYOUT.healthHeight);
 c.fillStyle='#fff3ff88';c.fillRect(left,y,fill,1);
 if(fill>=2){c.fillStyle=e.boss?'#fff0b0':'#ffe4fb';c.fillRect(left+fill-1,y,1,ENEMY_BAR_LAYOUT.healthHeight);}
 c.restore();
 drawEnemyToughnessBar(c,e,x,y+ENEMY_BAR_LAYOUT.toughnessOffset,width);
 if(e.boss){c.font='bold 12px "PingFang SC","Microsoft YaHei",sans-serif';c.textAlign='center';c.textBaseline='alphabetic';c.strokeStyle='#07111e';c.lineWidth=3;c.strokeText(e.name,x,y-12);c.fillStyle='#ffd393';c.fillText(e.name,x,y-12);}
 if(e.mark>0){c.strokeStyle='#dc8aff';c.shadowColor='#b95eff';c.shadowBlur=4;c.lineWidth=1.5;c.beginPath();c.arc(left-12,y+3,3.5,0,Math.PI*2);c.stroke();}
 c.restore();
}
