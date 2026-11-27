const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const stops=new WeakMap();
export function playStopSparks(board,column,clock){
  if(reduced.matches)return;
  stops.get(board)?.();
  const reels=board.querySelector('#reels'),el=document.createElement('span');
  const size=130;
  Object.assign(el.style,{position:'absolute',pointerEvents:'none',zIndex:4,width:size+'px',height:size+'px',
    left:(reels.offsetLeft+(column+.5)*reels.offsetWidth/3-size/2)+'px',top:(reels.offsetTop+reels.offsetHeight-size*.72)+'px',
    background:'url("forest/recruit/line.png") 0 0 / 500% 500% no-repeat',imageRendering:'pixelated'});
  el.setAttribute('aria-hidden','true');board.append(el);
  const start=clock.now();let raf;
  function clear(){cancelAnimationFrame(raf);el.remove();stops.delete(board)}
  function draw(){
    const frame=Math.floor((clock.now()-start)/18);
    if(frame>=20||!el.isConnected){clear();return}
    if(!clock.active())el.style.backgroundPosition=(frame%5*25)+'% '+(Math.floor(frame/5)*25)+'%';
    raf=requestAnimationFrame(draw);
  }
  stops.set(board,clear);draw();
}
