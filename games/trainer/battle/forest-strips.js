import {SlotGenerator} from './original-reels.js';
import {SlotMachine} from './original-slot-machine.js';
import {OriginalSlotRespin,updateReelMotion} from './original-nail.js';
import {codes,faces,generator} from './forest-reels.js?v=move-category-1';

const rows=grid=>[0,3,6].map(start=>grid.slice(start,start+3).map(symbol=>codes[symbol]));
const hooks={stoneActive:()=>false,reportSpin(){},globalWaveTimer(){}};

// Resolve motion on a fixed clock so a saved outcome and reduced-motion playback
// use the very same strip positions as animated playback.
function sample(slot,columns,delay=0){
 const traces={},hz=60;
 for(const col of columns)traces[col]={positions:[0],impact:Infinity};
 let time=0;
 const host={spin:slot.spin,reels:slot.reels,reelStripPos:slot.reelStripPos,randomInteger:generator.random,
   isHammerFateTimedOut:()=>false,onImpact:(_,column)=>{traces[column-1].impact=time+delay}};
 while(true){
   time+=1/hz;
   const stopped=updateReelMotion(host,1/hz);
   for(const col of columns)traces[col].positions.push(slot.reels[col].pos);
   if(stopped)break;
 }
 for(const col of columns){
   const {strip,stripLen,stripStart}=slot.reels[col],symbols={...strip};
   const {positions,impact}=traces[col];
   traces[col]={end:time+delay,impact,
     at(t){const index=Math.max(0,Math.min(positions.length-1,(t-delay)*hz)),lo=Math.floor(index);
       return positions[lo]+(positions[Math.min(lo+1,positions.length-1)]-positions[lo])*(index-lo)},
     symbol(offset){return faces[symbols[((stripStart-1+offset)%stripLen+stripLen)%stripLen+1]]}
   };
 }
 return traces;
}

export function planStripMotion(state,next,frames,chance){
 const slot=new SlotMachine({slot:{rows:3,cols:3}},generator,hooks);
 const bank=state.stripBank??={reelStrips:{},reelStripPos:{}};
 Object.assign(slot,bank);
 slot.grid=rows(state.grid);slot._coreSpinMods={jokerChance:chance};
 slot.buildResultGrid=()=>rows(frames[0]?.grid??next);
 slot.stopTimes=[.6,.6,.6];
 slot.startSpin();
 for(const reel of slot.reels)reel.hardStop=true;
 const base=sample(slot,[0,1,2]);
 planExtraStrips(slot,frames,next);
 return base;
}
export function planExtraStrips(slot,frames,next){
 const respin=new OriginalSlotRespin(slot,()=>false);
 for(const [i,frame] of frames.entries()){
   if(!frame.columns||frame.lamp||frame.cell!==undefined)continue;
   const after=rows(frames[i+1]?.grid??next);
   slot.grid=rows(frame.grid);
   const greedy=frame.key==='GreedyTail',second=frame.phase===2;
   const timing=greedy?{accelTime:.06,decelTime:.01,settleTime:.11,stopAt:.72,vmax:30,hardStop:true}:
     {accelTime:.1,decelTime:.22,settleTime:.18,stopAt:.34,vmax:20};
   const targets=frame.columns.map(c=>({col:c+1,targetFinalSymbols:after.map(row=>row[c])}));
   respin.startMulti(targets,{timing});respin.beforeMotion(0);
   frame.motion=sample(slot,frame.columns,greedy&&second?.1:0);
 }
}

// The original stone branch generates the board and caches a special single-line roll.
export function planStoneSpin(state,stone){
 const weights=stone.weights,special=stone.special||0;
 function rollGrade(){
   const entries=[['special',special],...['normal','advanced','rare','legendary','prism'].map(g=>[g,weights[g]??0])];
   let roll=Math.random()*entries.reduce((sum,[,w])=>sum+w,0);
   for(const [grade,w] of entries){roll-=w;if(roll<0)return grade}
   return 'normal';
 }
 const gen=new SlotGenerator(generator.random,(_,base)=>{
   const grade=rollGrade();if(grade==='special')generator.random(1);
   return {grade,sym:grade==='special'?'Joker':base};
 });
 const slot=new SlotMachine({slot:{rows:3,cols:3}},gen,hooks);
 Object.assign(slot,state.stripBank??={reelStrips:{},reelStripPos:{}});
 slot.grid=rows(state.grid);
 slot.stonePackOnce={key:stone.key,probs:weights,special,...stone.pick?{pick:stone.pick}:{}};
 slot.stoneWinLinesOnce=stone.pick?1:stone.lines;
 slot.stoneSpinTimingOnce={accelTime:.06,hardStop:true,impactAmp:.34,impactDur:.24,settleTime:.11,stopSfxPitch:1.2,stopSfxVolumeMul:1.25,vmax:30,winHold:0,stopTimes:[1.5,1.5,1.5]};
 slot.startSpin();
 const grid=slot.pendingGrid.flat().map(code=>faces[code]);
 const motion=sample(slot,[0,1,2]);motion.stone=true;
 return {grid,motion,gradeForLine:id=>slot.result.stoneUnitsByLine?.[id]?.grade??rollGrade()};
}
