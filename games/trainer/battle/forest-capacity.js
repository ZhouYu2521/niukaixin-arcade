// OriginalSlotCapacityBlink and OriginalSlotVisualEffects use the unscaled UI clock.
export function capacityWarning(board,paused){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let active=false,suppressed=false,last=0,age=0,jitterAge=0,frame;
  function paint(time){
    const dt=paused()||document.hidden?0:Math.min(.1,(time-last)/1000);
    last=time;age+=dt;
    jitterAge=suppressed?0:jitterAge+dt;
    const alpha=.01+.14*Math.abs(Math.sin(Math.PI*age*.4));
    board.style.setProperty('--capacity-tint',reduced.matches?'.15':alpha);
    let shake=0;
    if(!suppressed&&!reduced.matches){
      try{shake=localStorage.getItem('dugou.shake')==='false'?0:2.5}catch{shake=2.5}
    }
    const phase=2*Math.PI*6*jitterAge;
    const x=shake*Math.round(Math.sin(phase)),y=shake*Math.round(.6*Math.cos(phase));
    board.style.setProperty('--capacity-x',x+'px');
    board.style.setProperty('--capacity-y',y+'px');
    frame=requestAnimationFrame(paint);
  }
  return (over,stone)=>{
    suppressed=stone;
    board.classList.toggle('capacity-warning',over&&!stone);
    if(active===over)return;
    active=over;
    if(over){last=performance.now();paint(last);return}
    cancelAnimationFrame(frame);age=0;jitterAge=0;
    board.style.removeProperty('--capacity-tint');
    board.style.removeProperty('--capacity-x');board.style.removeProperty('--capacity-y');
  };
}
