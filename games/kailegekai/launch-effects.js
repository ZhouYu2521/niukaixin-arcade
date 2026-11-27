/* Lightweight title-screen scenery. Drawn by the launch screen's shared RAF, at 30 fps. */
(() => {
  'use strict';
  function create(canvas,stage,runner,title){
    const ctx=canvas.getContext('2d',globalThis.KaikaRuntime?.canvas2D),TAU=Math.PI*2;
    let width=1,height=1,ratio=1,bounds=null,pet=null,theme=null,start=0,exit=-1,last=-Infinity,drawCount=0,stars=[],motes=[],pointer={x:0,y:0},tones=[];
    function seeded(seed){let n=seed;return ()=>{n|=0;n=n+0x6d2b79f5|0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
    function resize(){
      width=stage.clientWidth;height=stage.clientHeight;ratio=Math.min(devicePixelRatio||1,1.5);
      canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);ctx.imageSmoothingEnabled=false;
      bounds={x:runner.offsetLeft,y:runner.offsetTop,w:runner.clientWidth,h:runner.clientHeight,titleX:title.offsetLeft+title.clientWidth/2,titleY:title.offsetTop+title.clientHeight/2,titleH:title.clientHeight};last=-Infinity;
    }
    function reset(config,colors,time){
      pet=config;theme=colors;start=time;exit=-1;last=-Infinity;tones=[.09,.15,.22,.30].map(light=>'#'+[1,3,5].map(i=>Math.round(parseInt(colors.accent.slice(i,i+2),16)*light+3).toString(16).padStart(2,'0')).join(''));
      const seed=[...config.id+colors.id].reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0)|0,17),random=seeded(seed);
      stars=Array.from({length:28},()=>({x:.08+random()*.84,y:.10+random()*.70,size:random()>.84?2:1,phase:random()*TAU,speed:.4+random()*.55}));
      motes=Array.from({length:18},(_,i)=>({offset:random(),speed:.65+random()*.6,dy:(random()-.5)*.52,size:2+random()*2.4,phase:random()*TAU,side:i%2?1:-1}));
      pointer={x:0,y:0};resize();
    }
    function diamond(x,y,size,angle=0){ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(angle);ctx.beginPath();ctx.moveTo(0,-size);ctx.lineTo(size*.65,0);ctx.lineTo(0,size);ctx.lineTo(-size*.65,0);ctx.closePath();ctx.fill();ctx.restore();}
    function sparkle(x,y,size){ctx.fillRect(Math.round(x-size),Math.round(y),Math.round(size*2+1),1);ctx.fillRect(Math.round(x),Math.round(y-size),1,Math.round(size*2+1));}
    function polygon(points,color){ctx.fillStyle=color;ctx.beginPath();for(let i=0;i<points.length;i++){const [x,y]=points[i];i?ctx.lineTo(Math.round(x),Math.round(y)):ctx.moveTo(Math.round(x),Math.round(y));}ctx.closePath();ctx.fill();}
    function pine(x,y,h,t,phase=0){
      ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(t*.55+phase)*.012);ctx.fillStyle=tones[1];ctx.fillRect(-2,-h*.8,4,h*.8);
      for(let i=0;i<4;i++){const top=-h+i*h*.18,half=h*(.15+i*.025);polygon([[0,top],[-half*.35,top+h*.13],[-half*.24,top+h*.13],[-half,top+h*.33],[half,top+h*.33],[half*.24,top+h*.13],[half*.35,top+h*.13]],tones[2]);}
      ctx.restore();
    }
    function tree(x,y,h,t,broad=false,phase=0){
      ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(t*.38+phase)*.014);ctx.fillStyle=tones[2];ctx.fillRect(-3,-h*.75,6,h*.75);
      ctx.strokeStyle=tones[2];ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,-h*.34);ctx.lineTo(-h*.17,-h*.59);ctx.moveTo(0,-h*.5);ctx.lineTo(h*.15,-h*.72);ctx.stroke();
      const rx=h*(broad?.33:.26),ry=h*.22,cy=-h*.73;
      polygon([[-rx,cy+ry*.35],[-rx,cy-ry*.3],[-rx*.72,cy-ry*.3],[-rx*.72,cy-ry*.7],[-rx*.33,cy-ry*.7],[-rx*.33,cy-ry],[rx*.25,cy-ry],[rx*.25,cy-ry*.72],[rx*.7,cy-ry*.72],[rx*.7,cy-ry*.3],[rx,cy-ry*.3],[rx,cy+ry*.35],[rx*.6,cy+ry*.35],[rx*.6,cy+ry*.72],[-rx*.65,cy+ry*.72],[-rx*.65,cy+ry*.35]],tones[2]);
      if(broad){ctx.fillStyle=tones[3];ctx.fillRect(-rx*.65,cy-ry*.38,rx*.50,3);ctx.fillRect(rx*.16,cy-ry*.68,rx*.36,3);}ctx.restore();
    }
    function grass(x,y,size,t,phase=0){
      ctx.strokeStyle=tones[3];ctx.lineWidth=1;const wind=Math.sin(t*.9+phase)*size*.10;
      ctx.beginPath();ctx.moveTo(x-5,y);ctx.lineTo(x-size*.65+wind,y-size*.55);ctx.lineTo(x-2,y);ctx.moveTo(x,y);ctx.lineTo(x+wind,y-size);ctx.lineTo(x+2,y);ctx.moveTo(x+4,y);ctx.lineTo(x+size*.68+wind,y-size*.65);ctx.stroke();
    }
    function landscape(time,b,feet,reduced){
      const t=reduced?0:time,w=width,base=feet+3,setting=pet.landscape||'night-forest';
      const speed=w/390*(setting==='ice-coast'?.68:pet.id==='charge-gecko'?1.14:1);
      // The pet faces left, so its environment travels to the right. Each layer
      // samples a periodic world rather than moving a finite screenshot with a seam.
      const noise=(i,salt)=>{let n=Math.imul(((i%64+64)%64)+salt,374761393);n=Math.imul(n^n>>>13,1274126177);return ((n^n>>>16)>>>0)/4294967296;};
      function units(spacing,velocity,draw){const offset=(t*velocity*speed)%(spacing*64);for(let i=Math.floor(-offset/spacing)-1;i<=Math.ceil((w-offset)/spacing)+1;i++)draw(i,i*spacing+offset);}
      function ridge(y,amplitude,spacing,velocity,color,salt){const points=[];units(spacing,velocity,(i,x)=>points.push([x,y-noise(i,salt)*amplitude]));points.push([w+spacing,height],[-spacing,height]);polygon(points,color);}
      ctx.save();ctx.globalAlpha=1;
      if(setting==='ice-coast'){
        ridge(base-34,81,w*.21,7,tones[0],21);
        units(w*.53,14,(i,x)=>{const h=38+noise(i,4)*58,r=w*(.12+noise(i,8)*.07);polygon([[x-r,base+1],[x-r*.65,base-h*.45],[x-r*.23,base-h],[x+r*.28,base-h*.87],[x+r*.77,base-h*.32],[x+r,base+1]],tones[1]);polygon([[x-r*.23,base-h],[x+r*.28,base-h*.87],[x+r*.11,base-h*.62]],tones[2]);});
        ridge(base+17,4,w*.22,34,tones[1],45);
        units(w*.34,29,(i,x)=>{const y=base+26+(i%2)*5,r=22+noise(i,8)*25;polygon([[x-r,y],[x-r*.55,y-7],[x+r*.8,y-7],[x+r,y],[x+r*.43,y+4],[x-r*.8,y+4]],tones[2]);});
        ctx.strokeStyle=tones[3];ctx.globalAlpha=.6;
        for(let row=0;row<4;row++)units(61+row*9,34+row*9,(i,x)=>{const y=base+51+row*37;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+8+noise(i,12)*17,y);ctx.stroke();});
      }else{
        const rocky=setting==='highlands';
        ridge(base-45,rocky?90:48,w*.22,7,tones[0],12);
        ridge(base+2,27,w*.19,18,tones[1],38);
        if(setting==='night-forest')units(w*.29,28,(i,x)=>pine(x,base+9,w*(.24+noise(i,3)*.19),t,noise(i,5)*TAU));
        else if(setting==='forest')units(w*.37,28,(i,x)=>tree(x,base+9,w*(.23+noise(i,3)*.17),t,true,noise(i,5)*TAU));
        else if(setting==='grassland')units(w*.81,22,(i,x)=>tree(x,base+9,w*(.20+noise(i,3)*.11),t,true,noise(i,5)*TAU));
        else units(w*.48,32,(i,x)=>{const rw=w*(.08+noise(i,2)*.05),h=w*(.07+noise(i,7)*.09),y=base+8;polygon([[x-rw,y],[x-rw*.7,y-h*.4],[x-rw*.28,y-h],[x+rw*.60,y-h*.82],[x+rw,y-h*.30],[x+rw*.80,y]],tones[2]);polygon([[x-rw*.28,y-h],[x+rw*.60,y-h*.82],[x+rw*.15,y-h*.70]],tones[3]);});
        ridge(base+8,7,w*.13,45,tones[1],52);
        for(let row=0;row<3;row++)units(25+row*5,48+row*9,(i,x)=>grass(x,base+17+row*21,6+noise(i,7)*9,t,noise(i,8)*TAU));
        ctx.strokeStyle=tones[2];ctx.globalAlpha=.65;units(81,53,(i,x)=>{const y=base+91+(i%2)*11;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+7,y+2);ctx.lineTo(x+15,y);ctx.stroke();});
      }
      // Foreground tufts travel fastest and make forward progress clear on a phone.
      if(setting!=='ice-coast')units(70,72,(i,x)=>{const y=height-40+(i%2)*5;for(let j=0;j<3;j++)grass(x+j*5,y-j%2*3,11+noise(i+j,4)*11,t,noise(i+j,8)*TAU);});
      ctx.restore();
    }
    function scene(time,atlas,frame,reduced=false){
      if(!pet||!bounds||!theme)return;
      if(!reduced&&time-last<1000/30)return;last=time;drawCount++;
      const t=reduced?1.4:Math.max(0,(time-start)/1000),b=bounds,color=theme.accent,ink=theme.vars['--launch-ink'];
      const leave=exit<0?0:Math.min(1,(time-exit)/500),fade=1-leave;
      ctx.clearRect(0,0,width,height);ctx.save();ctx.lineWidth=1;
      // Sparse pixel stars leave the title, prompt and footer unobstructed.
      ctx.fillStyle=ink;
      for(const s of stars){const x=s.x*width+pointer.x*3,y=s.y*height+pointer.y*2;const nearText=Math.abs(y-b.titleY)<b.titleH*.4&&Math.abs(x-width/2)<width*.31;
        if(nearText||y>b.y+b.h*.92)continue;ctx.globalAlpha=(reduced?.14:.08+(Math.sin(t*s.speed+s.phase)+1)*.10)*fade;ctx.fillRect(Math.round(x),Math.round(y),s.size,s.size);}
      // Two incomplete arcs echo the crystal, at a deliberately slow orbit.
      ctx.strokeStyle=color;ctx.globalAlpha=.14*fade;
      for(let i=0;i<2;i++){ctx.beginPath();ctx.ellipse(b.titleX,b.titleY,width*.27+i*7,b.titleH*.72+i*4,Math.sin(t*.18)*.045,(i?Math.PI:0)+t*.045,(i?Math.PI:0)+t*.045+1.1);ctx.stroke();}
      if(!atlas){ctx.restore();return;}
      const actual=atlas.spriteBounds||{left:18,right:238,top:22,bottom:196},sx=b.w/256,sy=b.h/208;
      const feet=b.y+(actual.bottom+1)*sy+5,center=b.x+b.w*.51,back=b.x+actual.right*sx;
      landscape(t,b,feet,reduced);
      const water=pet.id==='frost-seal';
      // Whole-frame afterimages preserve all approved character proportions.
      if(pet.id==='blink-fox'&&!reduced){const dash=-b.w*.85*leave*leave;for(let i=2;i>=1;i--){ctx.globalAlpha=(.10/i)*fade;ctx.drawImage(atlas,frame*256,0,256,208,Math.round(b.x+10*i+dash),b.y,b.w,b.h);}}
      const effects=pet.id==='bloom-fawn'?'petal':pet.id==='charge-gecko'?'spark':pet.id==='astral-lion'?'star':water?'bubble':'shard';
      const count=reduced?5:motes.length;
      for(let i=0;i<count;i++){
        const m=motes[i],life=reduced?m.offset:(t*.32*m.speed+m.offset)%1,alpha=Math.sin(life*Math.PI)*.46*fade;
        const x=back-10+life*b.w*.28+(leave?leave*b.w*.42:0),y=b.y+b.h*(.42+m.dy)+Math.sin(t*2+m.phase)*3-life*(water?28:9);
        // Keep all particles above the prompt and within the portrait stage.
        if(y>feet+8||x>width-12||x<b.x+b.w*.36)continue;
        ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.fillStyle=i%4===0?ink:color;
        if(effects==='bubble'){ctx.lineWidth=1;ctx.beginPath();ctx.arc(Math.round(x),Math.round(y),m.size,0,TAU);ctx.stroke();if(i%3===0)ctx.fillRect(Math.round(x-1),Math.round(y-m.size+1),1,1);}
        else if(effects==='petal'){diamond(x,y,m.size*1.1,t*.7+m.phase);}
        else if(effects==='star'){sparkle(x,y,m.size*.85);}
        else if(effects==='spark'){ctx.beginPath();ctx.moveTo(Math.round(x-4),Math.round(y-3));ctx.lineTo(Math.round(x),Math.round(y-1));ctx.lineTo(Math.round(x-1),Math.round(y+2));ctx.lineTo(Math.round(x+4),Math.round(y+3));ctx.stroke();}
        else{diamond(x,y,m.size*.7,Math.PI/4);ctx.globalAlpha=alpha*.32;ctx.fillRect(Math.round(x+4),Math.round(y),7,1);}
      }
      // Quiet horizontal traces suggest forward movement, without drawing a road.
      if(!reduced&&!water){ctx.fillStyle=color;for(let i=0;i<5;i++){const life=(t*.72+i*.2)%1;ctx.globalAlpha=Math.sin(life*Math.PI)*.14*fade;ctx.fillRect(Math.round(center-b.w*.20+life*b.w*.76),Math.round(feet+2+i%2*3),Math.round(8+life*9),1);}}
      // One brief crystal birth, then a clear start burst with no full-screen flash.
      const birth=t<1.15?t/1.15:-1,burst=exit<0?birth:leave;
      if(!reduced&&burst>=0&&burst<1){const x0=exit<0?b.titleX:center,y0=exit<0?b.titleY:feet-8,r=(exit<0?35:22)+burst*(exit<0?65:105);ctx.fillStyle=ink;
        for(let i=0;i<12;i++){const a=i/12*TAU-.4;ctx.globalAlpha=(1-burst)*(exit<0?.36:.65);diamond(x0+Math.cos(a)*r,y0+Math.sin(a)*r*.42,1.5+(1-burst)*1.5,a);}
      }
      ctx.restore();
    }
    return {resize,reset,draw:scene,enter(time){exit=time;last=-Infinity;},pointer(x,y){pointer={x,y};},get frames(){return drawCount;}};
  }
  globalThis.KaikaLaunchEffects={create};
})();
