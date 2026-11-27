// Original repaired pixels, continuous root-pinned deformation. Time is in seconds.
export const PERIOD = 3.2;
const clamp = (x, a=0, b=1) => Math.max(a, Math.min(b, x));
const smooth = (a,b,x) => { const u=clamp((x-a)/(b-a)); return u*u*(3-2*u); };
export function motionAt(seconds, amount=1) {
  const p=seconds/PERIOD*Math.PI*2;
  return {front:18*Math.sin(p)*amount, rear:12*Math.sin(p-.65)*amount,
    light:.5-.5*Math.cos(p)};
}
export function createHeadMotion(image, createCanvas) {
  const w=image.width,h=image.height;
  const source=createCanvas(w,h),sc=source.getContext('2d');sc.drawImage(image,0,0);
  const original=sc.getImageData(0,0,w,h), pixels=original.data;
  const animated=createCanvas(w,h),ac=animated.getContext('2d');
  const top=ac.createImageData(w,160), out=top.data;
  // Each free tip bends into its fixed root. Background participates in the same
  // mapping, so no duplicated fin, cut seam, or unfilled hole can be exposed.
  const weights=new Float32Array(w*160*2);
  for(let y=0;y<160;y++)for(let x=0;x<w;x++) {
    const i=(y*w+x)*2;
    weights[i]=Math.pow(clamp(1-y/100),1.4)*(1-smooth(230,252,x));
    weights[i+1]=Math.pow(clamp((155-y)/100),1.5)*smooth(240,260,x);
  }
  const visor=createCanvas(w,h),vc=visor.getContext('2d');
  vc.beginPath();vc.moveTo(173,207);vc.lineTo(319,274);vc.lineTo(350,271);
  vc.lineTo(343,296);vc.lineTo(301,308);vc.lineTo(175,245);vc.closePath();
  vc.fillStyle='#fff';vc.fill();vc.globalCompositeOperation='source-in';vc.drawImage(image,0,0);
  // Limit emission to cyan pixels; white armor and dark contours stay unchanged.
  const band=vc.getImageData(0,0,w,h);
  for(let i=0;i<band.data.length;i+=4){const r=band.data[i],g=band.data[i+1],b=band.data[i+2];
    band.data[i+3]*=smooth(35,105,Math.min(g,b)-r);
  }
  vc.putImageData(band,0,0);
  const lightLayer=createCanvas(w,h),lc=lightLayer.getContext('2d');
  const lightPixels=lc.createImageData(w,h),active=[];
  lightPixels.data.set(band.data);
  for(let i=0;i<band.data.length;i+=4)if(band.data[i+3])active.push(i);
  const glow=createCanvas(w,h),gc=glow.getContext('2d'),glowPixels=gc.createImageData(w,h);
  let alpha=Float32Array.from({length:w*h},(_,i)=>band.data[i*4+3]);
  // Preblur the emission mask once. Avoid browser-specific shadow rendering.
  for(let pass=0;pass<3;pass++){
    const horizontal=new Float32Array(w*h),vertical=new Float32Array(w*h),radius=4;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      let sum=0;for(let d=-radius;d<=radius;d++)if(x+d>=0&&x+d<w)sum+=alpha[y*w+x+d];
      horizontal[y*w+x]=sum/9;
    }
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      let sum=0;for(let d=-radius;d<=radius;d++)if(y+d>=0&&y+d<h)sum+=horizontal[(y+d)*w+x];
      vertical[y*w+x]=sum/9;
    }
    alpha=vertical;
  }
  for(let i=0;i<w*h;i++){glowPixels.data[i*4+1]=235;glowPixels.data[i*4+2]=255;glowPixels.data[i*4+3]=alpha[i];}
  gc.putImageData(glowPixels,0,0);
  function frame(seconds,{sway=1,breath=1}={}) {
    const state=motionAt(seconds,sway);
    for(let y=0;y<160;y++)for(let x=0;x<w;x++){
      let sx=x;
      // Invert the smooth field rather than leaving holes in a forward splat.
      for(let k=0;k<5;k++){
        const q=clamp(Math.round(sx),0,w-1),i=(y*w+q)*2;
        sx=x-state.front*weights[i]-state.rear*weights[i+1];
      }
      const dst=(y*w+x)*4,lo=Math.floor(sx),f=sx-lo;
      let alpha=0,r=0,g=0,b=0;
      for(let k=0;k<2;k++){
        const xx=lo+k;if(xx<0||xx>=w)continue;
        const j=(y*w+xx)*4,a=pixels[j+3]*(k?f:1-f);
        alpha+=a;r+=pixels[j]*a;g+=pixels[j+1]*a;b+=pixels[j+2]*a;
      }
      out[dst]=alpha?r/alpha:0;out[dst+1]=alpha?g/alpha:0;
      out[dst+2]=alpha?b/alpha:0;out[dst+3]=alpha;
    }
    ac.clearRect(0,0,w,h);ac.drawImage(source,0,0);ac.putImageData(top,0,0);
    ac.save();
    const emission=1+breath*(-.5+state.light*.95);
    for(const i of active)for(let c=0;c<3;c++)lightPixels.data[i+c]=band.data[i+c]*emission;
    lc.putImageData(lightPixels,0,0);ac.drawImage(lightLayer,0,0);
    ac.globalCompositeOperation='screen';
    ac.globalAlpha=breath*state.light*.24;
    if(ac.globalAlpha>0)ac.drawImage(glow,0,0);
    ac.restore();
    return animated;
  }
  return {frame, width:w,height:h, source,visor};
}
