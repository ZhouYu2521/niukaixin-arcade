import silhouettes from './forest/idle/spawn-masks.js';

const pixel=2.5;
// Roster centres occupy x=234..394 in the original arena, whose left edge is 218.
// Forest units store their feet, with the grass running from y=407 to y=574.
const left=(234-218)*pixel,back=407,height=167,width=160,depth=70;
const world=p=>({x:(p.x-left)/pixel,y:(p.y-back)*depth/height});
const field=(x,y)=>({x:left+x*pixel,y:back+y*height/depth});
export function groundPoint(x,y){
 return {x:Math.max(left,Math.min(left+width*pixel,x)),y:Math.max(back,Math.min(back+height,y))};
}

const masks=new Map();
function maskFor(id){
 if(!masks.has(id)){
   const [x,y,w,h,data]=silhouettes[id];
   masks.set(id,{x,y,w,h,bytes:atob(data),stride:Math.ceil(w/8)});
 }
 return masks.get(id);
}
// The bottom rows locate the feet without including raised wings, heads or tails.
export function rosterShadowOffset(id){
 const {x,w,h,bytes,stride}=maskFor(id);
 let left=w,right=0;
 for(let row=Math.max(0,h-3);row<h;row++){
   for(let col=0;col<w;col++){
     if(!(bytes.charCodeAt(row*stride+(col>>3))&(128>>(col%8))))continue;
     left=Math.min(left,col);right=Math.max(right,col+1);
   }
 }
 return (x+(left+right)/2)*pixel;
}
function touches(a,p,b,q){
 // Sample visible pixels in source-image coordinates, relative to the new unit.
 const dx=Math.round((q.x-p.x)/pixel)+b.x-a.x,dy=Math.round((q.y-p.y)/pixel)+b.y-a.y;
 const right=Math.min(a.w,dx+b.w),bottom=Math.min(a.h,dy+b.h);
 for(let y=Math.max(0,dy);y<bottom;y++){
   for(let x=Math.max(0,dx);x<right;x++){
     if((a.bytes.charCodeAt(y*a.stride+(x>>3))&(128>>(x%8)))&&
       (b.bytes.charCodeAt((y-dy)*b.stride+((x-dx)>>3))&(128>>((x-dx)%8))))return true;
   }
 }
 return false;
}
export function naturalSpawn(id,positions,speciesAt,formation){
 const mask=maskFor(id),others=positions.map((p,i)=>({p,unit:world(p),mask:maskFor(speciesAt(i))}));
 const bands={rear:[8,66],front:[94,152]};
 const band=bands[formation];
 const searchRight=width*.76,wantX=band?(band[0]+band[1])/2:searchRight*.42,wantY=depth*.52;
 let best,high=-Infinity;
 function consider(x,y){
   x=Math.round(x);y=Math.round(y);
   const p=field(x,y);
   let separation=64*64*4;
   for(const other of others){
     if(touches(mask,p,other.mask,other.p))return false;
     separation=Math.min(separation,(x-other.unit.x)**2+(y-other.unit.y)**2);
   }
   const score=(band?Math.min(separation,26**2):separation)-(x-wantX)**2*(band?1:.12)-(y-wantY)**2*.035;
   if(score>high){best=p;high=score}
   return true;
 }
 if(band){
   const [start,end]=band;
   consider(wantX,wantY);
   for(let n=0;n<72;n++)consider(start+(end-start)*Math.random(),depth*(.08+Math.random()*.84));
   if(best)return best;
   for(let x=start;x<=end;x+=2)for(let y=0;y<=depth;y+=2)consider(x,y);
   if(best)return best;
   for(let x=0;x<=width;x+=2)for(let y=0;y<=depth;y+=2)consider(x,y);
   return best??field(Math.round(wantX),Math.round(wantY));
 }
 for(let n=0;n<72;n++)consider(searchRight*Math.random()**1.18,depth*(.08+Math.random()*.84));
 if(best)return best;
 for(const limit of [searchRight,width]){
   for(let x=0;x<=limit;x+=10)for(let i=0;i<=Math.ceil(depth/10);i++){
     const y=depth/2+(i%2?-1:1)*Math.ceil(i/2)*10;
     if(y>=0&&y<=depth&&consider(x,y))return best;
   }
 }
 return field(Math.round(wantX),Math.round(wantY));
}
