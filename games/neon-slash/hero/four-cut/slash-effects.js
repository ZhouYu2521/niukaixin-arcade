import {slashFrames} from './vfx/frames.js?v=smooth-blue-white-4';
export {slashFrames};
export const SLASH_STYLE={fresh:'#99dcff',tail:'#ffffff',coreBlur:2.2,haloBlur:6,haloOpacity:.19,contour:'quadratic-smooth',attachment:'blade-axis-overlap'};
const ATTACHED_FRAMES=new Set([6,7,8,16,17,24,25,32]);
function smoothContour(p){
 const samples=[];
 for(let i=0;i<p.length;i++){
  const a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length],start={x:(a.x+b.x)/2,y:(a.y+b.y)/2},end={x:(b.x+c.x)/2,y:(b.y+c.y)/2};
  for(let j=0;j<12;j++){const t=j/12,s=1-t;samples.push({x:s*s*start.x+2*s*t*b.x+t*t*end.x,y:s*s*start.y+2*s*t*b.y+t*t*end.y});}
 }
 return samples;
}
const cross=(a,b)=>a.x*b.y-a.y*b.x;
function connectBlade(rig,polygons){
 const g=rig.blade.grip,tip=rig.blade.tip,dx=tip.x-g.x,dy=tip.y-g.y,L=Math.hypot(dx,dy),u={x:dx/L,y:dy/L},normal={x:-u.y,y:u.x};
 const outline=smoothContour(polygons.reduce((a,b)=>a.length>b.length?a:b)),mean=outline.reduce((a,p)=>a+(p.x-g.x)*normal.x+(p.y-g.y)*normal.y,0),side=Math.sign(mean)||1,n={x:normal.x*side,y:normal.y*side};
 const inside=b=>{let yes=false;for(let i=0,j=outline.length-1;i<outline.length;j=i++){const a=outline[i],c=outline[j];if((a.y>b.y)!==(c.y>b.y)&&b.x<(c.x-a.x)*(b.y-a.y)/(c.y-a.y)+a.x)yes=!yes;}return yes;};
 const edgeAt=b=>{
  if(inside(b))return b;
  let nearest=null,distance=Infinity,rayPoint=null,rayDistance=Infinity;
  for(let i=0;i<outline.length;i++){
   const a=outline[i],z=outline[(i+1)%outline.length],edge={x:z.x-a.x,y:z.y-a.y},delta={x:a.x-b.x,y:a.y-b.y},den=cross(n,edge);
   if(Math.abs(den)>1e-8){const t=cross(delta,edge)/den,v=cross(delta,n)/den;if(t>=0&&v>=0&&v<=1&&t<rayDistance){rayDistance=t;rayPoint={x:b.x+n.x*t,y:b.y+n.y*t};}}
   const h=Math.max(0,Math.min(1,((b.x-a.x)*edge.x+(b.y-a.y)*edge.y)/(edge.x*edge.x+edge.y*edge.y||1))),p={x:a.x+edge.x*h,y:a.y+edge.y*h},d=Math.hypot(p.x-b.x,p.y-b.y);
   if(d<distance){distance=d;nearest=p;}
  }
  if(rayPoint&&rayDistance<=L*.36)return {x:rayPoint.x+n.x*12,y:rayPoint.y+n.y*12};
  if(distance>L*.18)return null;
  const d=distance||1;return {x:nearest.x+(nearest.x-b.x)/d*12,y:nearest.y+(nearest.y-b.y)/d*12};
 };
 const samples=[];
 // The axis is inside the actual blade cutout, so this overlaps under its
 // coloured pixels instead of stopping at an antialiased exterior edge.
 for(let i=0;i<=48;i++){const t=.12+.88*i/48,b={x:g.x+dx*t,y:g.y+dy*t};samples.push({blade:b,arc:edgeAt(b)});}
 const bridges=[];
 for(let i=1;i<samples.length;i++){const a=samples[i-1],b=samples[i];if(a.arc&&b.arc)bridges.push([a.blade,b.blade,b.arc,a.arc]);}
 return bridges;
}
// Source screen positions identify the newly swept edge and older trailing end.
// They are retargeted by the same grip/axis mapping as the contour, so the
// colour flow follows the cut rather than the canvas's left/right direction.
const AGE={
 6:[[416,192],[400,312],1],7:[[328,208],[400,300],1],8:[[332,208],[356,298],.8],9:[[336,208],[356,286],.2],
 12:[[378,130],[472,204],.85],13:[[466,148],[456,212],.9],14:[[484,216],[440,232],.9],15:[[496,224],[452,260],.85],
 16:[[360,250],[430,195],1],17:[[350,304],[366,196],.9],18:[[346,334],[332,196],.22],
 24:[[390,90],[350,332],1],25:[[480,25],[310,330],.92],26:[[440,36],[310,310],.16],
 32:[[235,282],[550,92],1],33:[[230,348],[250,180],.55],34:[[230,348],[300,280],.12]
};
// Native body and motion stay untouched. Effects alone are retargeted to the
// current weapon grip/axis, with grounded lower arcs adapted to this long blade.
export function slashAt(rig){
 const f=slashFrames.frames[rig.measure.frame];if(!f?.active)return {frame:rig.measure.frame,polygons:[],active:false};
 const g=rig.blade.grip,a=f.sourceBladeAxis*Math.PI/180,u=[Math.cos(a),Math.sin(a)],v=[-u[1],u[0]];
 const bladeScreen=Math.hypot(rig.blade.tip.x-g.x,rig.blade.tip.y-g.y),projectedSource=slashFrames.sourceNominalBladePixels*({6:.22,13:.48,14:.40,15:.32}[f.frame]??1);
 const alongScale=bladeScreen/projectedSource,crossScale=4.2;
 const transform=([x,y])=>{const along=x*u[0]+y*u[1],across=x*v[0]+y*v[1];return{x:g.x+u[0]*along*alongScale+v[0]*across*crossScale,y:g.y+u[1]*along*alongScale+v[1]*across*crossScale};};
 let polygons=f.polygons.map(p=>p.map(transform));
 const maxY=Math.max(...polygons.flat().map(p=>p.y));
 // Preserve the upper/blade-facing contour and compress only the downward
// tail into the available hand-to-ground space; never move the character.
 const lowerScale=maxY> -12?Math.max(.1,(-12-g.y)/(maxY-g.y)):1;
 polygons=polygons.map(p=>p.map(v=>v.y>g.y?{x:v.x,y:g.y+(v.y-g.y)*lowerScale}:v));
 const [newest,oldest,freshness]=AGE[f.frame],mapSource=([x,y])=>{const p=transform([f.sourceGrip[0]-x,y-f.sourceGrip[1]]);return p.y>g.y?{x:p.x,y:g.y+(p.y-g.y)*lowerScale}:p;};
 const bridges=ATTACHED_FRAMES.has(f.frame)?connectBlade(rig,polygons):[];
 return{frame:f.frame,active:true,layer:f.layer,kind:f.kind,polygons,bridges,newest:mapSource(newest),oldest:mapSource(oldest),freshness,sourcePixels:f.sourceBrightPixels,grip:g,alongScale,crossScale,lowerScale};
}
function mixWhite(hex,amount){const n=parseInt(hex.slice(1),16),c=[n>>16,(n>>8)&255,n&255].map(v=>Math.round(255+(v-255)*amount));return`rgb(${c.join(',')})`;}
export function drawSlashEffects(ctx,rig,{opacity=1,layer='all'}={}){
 const effect=slashAt(rig);if(!effect.active||(layer!=='all'&&layer!==effect.layer))return effect;
 ctx.save();ctx.globalAlpha*=opacity;
 const gradient=ctx.createLinearGradient(effect.newest.x,effect.newest.y,effect.oldest.x,effect.oldest.y);
 gradient.addColorStop(0,mixWhite(SLASH_STYLE.fresh,effect.freshness));
 gradient.addColorStop(.18,mixWhite(SLASH_STYLE.fresh,effect.freshness*.95));
 gradient.addColorStop(.62,mixWhite(SLASH_STYLE.fresh,effect.freshness*.32));
 gradient.addColorStop(1,SLASH_STYLE.tail);ctx.fillStyle=gradient;ctx.beginPath();
 // Shared midpoint tangents remove the source's pixel stair steps before blur.
 for(let p of effect.polygons){
  if(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a.x*b.y-b.x*a.y;},0)<0)p=[...p].reverse();
  const last=p.at(-1),first=p[0];ctx.moveTo((last.x+first.x)/2,(last.y+first.y)/2);
  for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];ctx.quadraticCurveTo(a.x,a.y,(a.x+b.x)/2,(a.y+b.y)/2);}ctx.closePath();
 }
 for(let p of effect.bridges){if(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a.x*b.y-b.x*a.y;},0)<0)p=[...p].reverse();p.forEach((v,i)=>i?ctx.lineTo(v.x,v.y):ctx.moveTo(v.x,v.y));ctx.closePath();}
 // Nonzero winding merges overlapping bridge cells and the arc into one fill.
 ctx.save();ctx.globalAlpha*=SLASH_STYLE.haloOpacity;ctx.filter=`blur(${SLASH_STYLE.haloBlur}px)`;ctx.fill();ctx.restore();
 ctx.filter=`blur(${SLASH_STYLE.coreBlur}px)`;ctx.fill();ctx.restore();return effect;
}
