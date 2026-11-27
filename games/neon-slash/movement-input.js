import {PLAYER_RUN_MOTION} from './player-run-motion.js?v=run-coast-15';
const DIRECTIONS={a:'left',ArrowLeft:'left',d:'right',ArrowRight:'right',w:'up',ArrowUp:'up',s:'down',ArrowDown:'down'};
export class MovementInput{
 constructor(keys=new Set(),tapWindow=260){this.keys=keys;this.tapWindow=tapWindow;this.lastTap=null;this.runDirection=null;this.runCarry=0;this.horizontal='right';this.vertical='down';}
 held(direction){return Object.entries(DIRECTIONS).some(([key,dir])=>dir===direction&&this.keys.has(key));}
 press(key,time=performance.now(),repeat=false){
  const direction=DIRECTIONS[key];if(!direction)return false;
  const alreadyHeld=this.held(direction);this.keys.add(key);
  if(!repeat){if(direction==='left'||direction==='right')this.horizontal=direction;else this.vertical=direction;}
  if(repeat||alreadyHeld)return false;
  if(this.runDirection){this.runDirection=direction;this.runCarry=PLAYER_RUN_MOTION.coastDuration;this.lastTap=null;return false;}
  const double=this.lastTap?.direction===direction&&time>=this.lastTap.time&&time-this.lastTap.time<=this.tapWindow;
  if(double){this.runDirection=direction;this.runCarry=PLAYER_RUN_MOTION.coastDuration;this.lastTap=null;}
  else this.lastTap={direction,time};
  return double;
 }
 release(key){
  if(!this.keys.delete(key))return;
  const direction=DIRECTIONS[key],{dx,dy}=this.vector();
  if(this.runDirection&&direction&&!dx&&!dy)this.runCarry=PLAYER_RUN_MOTION.coastDuration;
 }
 cancelRun(){this.runDirection=null;this.runCarry=0;this.lastTap=null;}
 clear(){this.keys.clear();this.cancelRun();}
 vector(){
  const left=this.held('left'),right=this.held('right'),up=this.held('up'),down=this.held('down');
  return {dx:left&&right?(this.horizontal==='left'?-1:1):Number(right)-Number(left),dy:up&&down?(this.vertical==='up'?-1:1):Number(down)-Number(up)};
 }
 tick(dt){if(!this.runDirection)return;const {dx,dy}=this.vector();if(dx||dy)this.runCarry=PLAYER_RUN_MOTION.coastDuration;else{this.runCarry=Math.max(0,this.runCarry-dt);if(this.runCarry<=1e-9)this.cancelRun();}}
 sample(){
  const {dx,dy}=this.vector();
  return {dx,dy,sprint:(dx!==0||dy!==0)&&(this.keys.has('Shift')||this.runDirection!==null)};
 }
}
