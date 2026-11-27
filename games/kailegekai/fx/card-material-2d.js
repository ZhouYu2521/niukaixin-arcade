/* Bounded Canvas2D presentation for browsers without card shaders. */
(() => {
  'use strict';
  function breath(time,seed=0){const wave=Math.sin(time*2.1+seed);return{x:1+wave*.008,y:1+wave*.016};}
  function material(ctx,model,time=0,hover=0){
    const q=model.rarity||0;if(q<1||!model.preserveArt)return;
    const t=time*.18+(model.seed||0),x=24,y=80,w=504,h=420;
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
    if(q===5){ctx.globalAlpha=.96;ctx.fillStyle='#171b2e';ctx.fillRect(x,y,w,h);}
    const colours=q===5?['#944b86','#615aab','#3c929b','#807453','#944b86']:q===4?['#eaa5ca','#f1d775','#b8e8a2','#85d5d5','#b4a8e8','#eaa5ca']:q===3?['#dec6e4','#aacdd6','#f0d7a4','#c7a0d4']:q===2?['#a8d3ed','#d6edfb','#89b3db']:['#b0d4c6','#e5edd4','#9cc9ba'];
    const shift=Math.sin(t)*140,gradient=ctx.createLinearGradient(x+shift,y,x+w+shift,y+h);
    colours.forEach((c,i)=>gradient.addColorStop(i/(colours.length-1),c));ctx.globalAlpha=q===5?.32:q>=3?.55:.48;ctx.fillStyle=gradient;ctx.fillRect(x,y,w,h);
    ctx.globalAlpha=.18+hover*.1;ctx.strokeStyle=q>=4?'#fff2ba':'#f2ffff';ctx.lineWidth=2;
    if(q===2){for(let r=35;r<350;r+=54){ctx.beginPath();ctx.ellipse(276,285,r,r*.7,0,0,Math.PI*2);ctx.stroke();}}
    if(q===3){for(let i=-420;i<600;i+=48){ctx.beginPath();ctx.moveTo(x+i,y);ctx.lineTo(x+i+h,y+h);ctx.moveTo(x+i+h,y);ctx.lineTo(x+i,y+h);ctx.stroke();}}
    const band=((t*.8)%2-1)*800,shine=ctx.createLinearGradient(band,0,band+160,0);shine.addColorStop(0,'#ffffff00');shine.addColorStop(.5,'#ffffff');shine.addColorStop(1,'#ffffff00');ctx.globalAlpha=.18+hover*.16;ctx.fillStyle=shine;ctx.fillRect(x,y,w,h);
    if(q>=4)for(let i=0;i<18;i++){const px=x+((i*137+31)%w),py=y+((i*83+29)%h),a=Math.max(0,Math.sin(time*1.8+i*3.7))**4;ctx.globalAlpha=a*.7;ctx.fillStyle=i%3?'#fff8dc':'#bde7f5';ctx.fillRect(px-3,py,9,3);ctx.fillRect(px,py-3,3,9);}
    ctx.restore();
  }
  function frame(ctx,model,time=0){
    if(!model.preserveArt||model.rarity<3)return;
    const colours=model.rarity===5?['#e783c8','#f3d877','#a4dfbc','#7cc9e6','#ab8de7','#e783c8']:model.rarity===4?['#e5bd61','#fff4c4','#c89545']:['#bc9ecf','#f0cfed','#a9c5df'];
    const offset=Math.sin(time*.4+(model.seed||0))*250,g=ctx.createLinearGradient(offset,0,552+offset,756);colours.forEach((c,i)=>g.addColorStop(i/(colours.length-1),c));
    ctx.save();ctx.globalAlpha=.9;ctx.strokeStyle=g;ctx.lineWidth=3;ctx.strokeRect(4.5,4.5,543,747);ctx.restore();
  }
  globalThis.KaikaCard2D={breath,material,frame};
})();
