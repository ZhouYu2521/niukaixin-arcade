const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const pixel=2.5;
const drops=new WeakMap();
function pose(stage,height){
 const fighter=stage.parentElement.parentElement;
 fighter.style.setProperty('--roster-lift-y',(-Math.floor(height+.5)*pixel)+'px');
 const strength=Math.max(0,Math.min(1,height/5));
 fighter.style.setProperty('--lift-shadow-scale',1-.1*strength);
 fighter.style.setProperty('--lift-shadow-alpha',1-.25*strength);
}
export function liftRosterUnit(stage,clock,update){
 cancelAnimationFrame(drops.get(stage));drops.delete(stage);
 const fighter=stage.closest('.fighter');
 fighter.classList.remove('dropping');
 let frame,age=0,last=clock(),height=0;
 function tick(){
   const now=clock(),dt=Math.max(0,Math.min(.1,(now-last)/1000));
   age+=dt*.95;last=now;
   height=reduced.matches?5:age<.2?5*(1-(1-age/.2)**2):5+1.5*Math.sin((age-.2)*4*Math.PI);
   pose(stage,height);update(dt);frame=requestAnimationFrame(tick);
 }
 tick();
 return ()=>{cancelAnimationFrame(frame);return height};
}
export function dropRosterUnit(stage,height,clock){
 if(reduced.matches||height<=0){pose(stage,0);return}
 const fighter=stage.closest('.fighter');
 fighter.classList.add('dropping');
 let elapsed=0,last=clock();
 function tick(){
   if(!stage.isConnected)return;
   const now=clock();elapsed+=Math.max(0,Math.min(.1,(now-last)/1000))*.95;last=now;
   const t=Math.min(1,elapsed/.08)-1;
   pose(stage,-height*t*t*(2.70158*t+1.70158));
   if(t<0)drops.set(stage,requestAnimationFrame(tick));
   else{drops.delete(stage);fighter.classList.remove('dropping')}
 }
 tick();
}
