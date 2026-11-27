export const ENEMY_TOUGHNESS=Object.freeze({normal:2,armored:4,boss:20,lightDamage:1,heavyDamage:2,recovery:10,bossRecovery:2});
export const toughnessRecoveryDuration=e=>e.boss?ENEMY_TOUGHNESS.bossRecovery:ENEMY_TOUGHNESS.recovery;
export function toughnessCapacity(type,boss=false){return boss?ENEMY_TOUGHNESS.boss:['shield','hammer','charger'].includes(type)?ENEMY_TOUGHNESS.armored:ENEMY_TOUGHNESS.normal;}
export function newEnemyToughness(type,boss=false){const toughnessMax=toughnessCapacity(type,boss);return {toughnessMax,toughness:toughnessMax,toughnessRecovery:0};}
export function restoreEnemyToughness(e){
 const state=newEnemyToughness(e.type,e.boss),values=[e.toughnessMax,e.toughness,e.toughnessRecovery];
 if(values.every(v=>v===undefined))return state;
 // Old Boss saves used 8 toughness and a 10-second recovery. Preserve both
 // remaining proportions when migrating, rather than restarting either bar.
 const legacyBoss=e.boss&&e.toughnessMax===8,recovery=toughnessRecoveryDuration(e),savedRecovery=legacyBoss?ENEMY_TOUGHNESS.recovery:recovery;
 if(!values.every(Number.isFinite)||e.toughnessMax<=0||e.toughness<0||e.toughness>e.toughnessMax||e.toughnessRecovery<0||e.toughnessRecovery>savedRecovery||e.toughness===0&&e.toughnessRecovery===0||e.toughness>0&&e.toughnessRecovery!==0)return null;
 return {...state,toughness:e.toughness/e.toughnessMax*state.toughnessMax,toughnessRecovery:legacyBoss?e.toughnessRecovery/savedRecovery*recovery:e.toughnessRecovery};
}
export const canInterruptEnemy=e=>e.toughness===0;
export function damageEnemyToughness(e,heavy=false){
 const interrupt=canInterruptEnemy(e);
 if(!interrupt){e.toughness=Math.max(0,e.toughness-(heavy?ENEMY_TOUGHNESS.heavyDamage:ENEMY_TOUGHNESS.lightDamage));if(e.toughness===0)e.toughnessRecovery=toughnessRecoveryDuration(e);}
 return interrupt;
}
export function tickEnemyToughness(e,dt){
 if(e.hp<=0||e.toughness!==0)return;
 e.toughnessRecovery=Math.max(0,e.toughnessRecovery-dt);
 if(e.toughnessRecovery<1e-9){e.toughness=e.toughnessMax;e.toughnessRecovery=0;}
}
export function drawEnemyToughnessBar(c,e,x,y,width){
 const max=e.toughnessMax??toughnessCapacity(e.type,e.boss),value=e.toughness??max,broken=value===0,left=x-width/2;
 c.save();c.fillStyle='#0b2839';c.fillRect(left,y,width,3);
 if(!broken){c.shadowColor='#1ce9fa';c.shadowBlur=4;c.fillStyle='#32e8f4';c.fillRect(left,y,width*value/max,3);c.shadowBlur=0;c.fillStyle='#bbffffaa';c.fillRect(left,y,width*value/max,1);c.fillStyle='#071627';for(let i=1;i<max;i++)c.fillRect(left+width*i/max-.5,y,1,3);}
 else{
  const recovery=toughnessRecoveryDuration(e),remaining=Math.max(0,Math.min(1,(e.toughnessRecovery??recovery)/recovery));
  c.shadowColor='#ff66bb';c.shadowBlur=5;c.lineCap='round';c.lineJoin='bevel';
  c.fillStyle='#102839';c.fillRect(left,y,width,3);c.fillStyle='#6e315e';c.fillRect(left,y,width,1);
  c.fillStyle='#82f5ff';c.fillRect(left,y+4,width*(1-remaining),1);
  // A split shield replaces status text; its cyan ring drains over recovery.
  c.translate(left+width+18,y-1);c.strokeStyle='#603750';c.lineWidth=1.5;c.beginPath();c.arc(0,0,13,0,Math.PI*2);c.stroke();
  if(remaining>0){c.strokeStyle='#82f5ff';c.beginPath();c.arc(0,0,13,-Math.PI/2,-Math.PI/2+remaining*Math.PI*2);c.stroke();}
  c.strokeStyle='#ff66bb';c.lineWidth=1.8;c.beginPath();c.moveTo(-2,-8);c.lineTo(-8,-5);c.lineTo(-7,3);c.lineTo(-2,8);c.stroke();
  c.beginPath();c.moveTo(2,-8);c.lineTo(8,-5);c.lineTo(7,3);c.lineTo(2,8);c.stroke();
  c.strokeStyle='#ffe0f3';c.lineWidth=1.4;c.beginPath();c.moveTo(1,-6);c.lineTo(-2,-1);c.lineTo(2,1);c.lineTo(-1,6);c.stroke();
 }
 c.restore();
}
