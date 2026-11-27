// 关都早期物种的主动招式。坐标以角色脚底为基准，命中形状随角色身位变化。
const earlyReplaceFront = new Set([2,5,6,11,12,14,15,17,20,22,24,28,30,33,34,36,38,40,42,44,45,47,49,51,53,55,57]);
const earlyReplaceBack = new Set([12,28,31,34,40,44,45,51]);
function poseEarlyTravel(s,t,a){
  const {self,primary,back,side}=a;
  const step=(start,end)=>{
    const u=Math.max(0,Math.min(1,(t-start)/(end-start)));
    return u*u*(3-2*u);
  };
  const arch=u=>Math.sin(Math.PI*u);
  switch(s.id){
    case 6:{
      // 在焰扇之前振翼前跃，足下阴影沿地面走，喷完在前方落地。
      const go=step(.045,.25),land=step(.66,.83);
      self.x=68+44*go;self.groundY=103;
      self.y=103-14*go*(1-land)-6*arch(go);
      if(t>.045&&t<.18)self.walkDistance=44*go;
      break;
    }
    case 8:{
      // 原地缩入壳中，支撑点稳定；拦下直线攻击时才稍微后坐。
      const brace=step(.08,.29)*(1-step(.76,.94));
      self.x=68-3*brace-3*arch(step(.55,.61));self.y=103+3*brace;
      break;
    }
    case 9:case 17:case 18:case 31:{
      // 外力推动时保持承受冲击的姿势，结束后再切回待机。
      const window=s.id===9?[.52,.72]:
        s.id===17?[.52,.73]:s.id===18?[.52,.71]:[.60,.78];
      for(const key of s.targets)if(['primary','back','side'].includes(key)&&t>window[0]&&t<window[1])a[key].hurt=true;
      if(s.id===17){
        const approach=step(.03,.27);
        primary.x-=27*approach*(1-step(.39,.62));
        if(t>.03&&t<.27)primary.walkDistance=27*approach;
        if(t>.39&&t<.64)primary.hurt=true;
      }
      break;
    }
    case 15:{
      const flight=step(.15,.45);
      self.flightLane=true;self.x=68+110*flight;self.groundY=103-10*flight;
      self.y=self.groundY-14*arch(flight);
      delete self.walkDistance;
      if(t>.15&&t<.36)self.walkDistance=self.x-68;
      break;
    }
    case 26:{
      const clip=moveAnchors[26][2],frame=nativeActionFrame(clip,t);
      // Shock 自带四张整只纯白剪影；沿用紧邻的同姿彩色帧，让电流和耳尾的动作读得清。
      if(frame!==null && [3,6,9,11].includes(frame-clip[0]))self.frameOverride=frame-1;
      const brace=step(.11,.30)*(1-step(.32,.37)),kick=arch(step(.345,.48));
      self.x-=2*brace+3*kick;self.y+=2*brace-kick;self.groundY=103;
      break;
    }
    case 28:case 51:{
      // 横向移动只发生在地下。出土后与落点目标错开纵深。
      const triple=s.id===51,exitX=triple?220:188,exitY=triple?106:109;
      const tunnel=step(.22,.44);
      self.x=68+(exitX-68)*tunnel;self.y=103+(exitY-103)*tunnel;
      self.visible=t<.22||t>.44;self.groundY=self.y;
      self.y-=(triple?3:6)*arch(step(.44,.57));
      if(triple){
        side.x+=8;side.y+=4;
        back.x+=6;
        if(t>.52&&t<.73){back.hurt=true;side.hurt=true;}
      }
      break;
    }
    case 30:{
      // 第一脚后碎步追上被踢离队列的对手，停脚再出第二踢。
      const follow=step(.51,.65);
      self.x+=13*(follow-step(.54,.65));
      if(t>.51&&t<.65)self.walkDistance=13*follow;
      if(t>.40&&t<.53)primary.hurt=true;
      break;
    }
    case 42:{
      const outward=step(.14,.46),home=step(.64,.92);
      self.flightLane=true;self.x=68+151*(outward-home);
      self.groundY=103-20*(outward-home);
      self.y=self.groundY-22*arch(outward)-29*arch(home);
      if(t>.14&&t<.34)self.walkDistance=self.x-68;
      if(t>.64&&t<.92){self.facingOverride=-1;self.walkDistance=151*home;}
      break;
    }
    case 49:{
      const flight=step(.16,.65);
      self.flightLane=true;self.x=68+218*flight;self.groundY=103-22*flight;
      self.y=self.groundY-29*arch(flight)-25*flight+8*step(.70,.87);
      break;
    }
    case 57:{
      const chase=step(.54,.70);
      self.x+=27*(chase-step(.65,.73));self.y+=22*(chase-step(.65,.73));
      if(t>.54&&t<.70)self.walkDistance=35*chase;
      break;
    }
  }
}

function drawEarlyMove(c,s,e,t,layer,actors,art){
  if(s.slot!=='skill'||t<=0||t>=1)return;
  const {phase,mix,ease,arc,TAU,line,oval,poly,spark,glyph,debris,burst,chest,colors}=art;
  const {self,primary,side,back}=actors;
  const palette=colors[e.type]||colors['一般'];
  const hand=self.emit || [self.x+11,self.y-13], main=chest(primary), flank=chest(side), rear=chest(back);
  const window=(a,b)=>phase(t,a,b);
  const draw=(a,b,fn)=>{if(t>a&&t<b)fn(window(a,b));};
  function stroke(pts,col,w=1){line(c,pts,col,w);}
  function shape(origin,points,col){poly(c,points.map(([dx,dy])=>[origin[0]+dx,origin[1]+dy]),col);}
  function travel(a,b,v,height=0){return [mix(a[0],b[0],v),mix(a[1],b[1],v)-arc(v)*height];}
  function sigil(m,at,size,angle=0,p=palette){glyph(c,m,...at,size,angle,p);}
  function glint(at,size,col=palette[2]){spark(c,...at,size,col);}
  function plume(at,v,p,span=20){debris(c,...at,v,p,span,9,true);}
  function rip(at,v,len,angle,width,p){
    if(v<=0||v>=1)return;
    const cs=Math.cos(angle),sn=Math.sin(angle),dx=cs*len,dy=sn*len;
    const head=Math.min(1,v*2.4),tail=Math.max(0,(v-.45)/.55);
    const start=[at[0]+dx*(tail-.5),at[1]+dy*(tail-.5)],end=[at[0]+dx*(head-.5),at[1]+dy*(head-.5)];
    const w=width*arc(v),mid=travel(start,end,.54);
    poly(c,[start,[mid[0]-sn*w,mid[1]+cs*w],end,[mid[0]+sn*w*.25,mid[1]-cs*w*.25]],p[1]);
    stroke([start,mid,end],p[2],1);
  }
  function leaves(at,v,p,n,r){
    for(let i=0;i<n;i++){
      const a=i*2.4+v*2.8,rr=(.3+.7*v)*r;
      sigil('leaf',[at[0]+Math.cos(a)*rr,at[1]+Math.sin(a)*rr*.45-6*arc(v)],(.2+.3*arc(v)),a,p);
    }
  }
  const earth=['#734d42','#c68a57','#ffe29a'],silver=['#685d72','#d5c7cc','#fff5cf'];
  const violet=['#674473','#bd72cf','#ffe3f5'],leaf=['#386549','#85bc52','#e4ffa3'];
  // 较厚的焰舌、尘云、岩柱和花瓣在演员后绘制，亮度不透过身体。
  if(s.id===45){
    for(const [i,start] of [.23,.57].entries())draw(start,start+.31,v=>{
      const r=(i?39:31)*Math.sin(v*Math.PI);
      for(let j=0;j<12;j++){
        const k=j*TAU/12+v*(i?-4.4:4.1),front=Math.sin(k)>.30;
        if(front!==(layer==='front'))continue;
        const pos=[self.x+Math.cos(k)*r,self.y+(front?0:-9)+Math.sin(k)*r*.37-(j%3)*2];
        sigil('petal',pos,(.30+(j%3)*.11)*Math.min(1,v*8,(1-v)*8),k,['#994567','#ee8eac','#ffe1b9']);
        if(j%3===0)stroke([[pos[0]-Math.sin(k)*4,pos[1]+Math.cos(k)*2],pos],'#ffdbc3');
      }
    });
    return;
  }
  if(layer==='back'){
    switch(s.id){
      case 6:{
        draw(.21,.79,v=>{
          const until=ease(window(.21,.46)),fade=Math.min(1,(1-v)*4.3);
          const endX=mix(hand[0],back.x+6,until),endY=mix(hand[1],main[1],until);
          function tongue(length,tilt,width,hue,phaseOffset){
            const top=[],bottom=[];
            for(let i=0;i<=16;i++){
              const f=i/16, x=mix(hand[0],endX,f*length), y=mix(hand[1],endY,f*length)+tilt*f;
              const run=Math.sin(t*31-f*16+phaseOffset);
              const w=(.8+width*Math.sin(f*Math.PI)*(.66+.34*run))*fade;
              top.push([x,y-w-3*f*run]);bottom.unshift([x,y+w-2*f*run]);
            }
            poly(c,[...top,...bottom],hue);
          }
          tongue(.99,-16,8,'#e35432',.8);tongue(.95,17,9,'#e65331',1.8);
          tongue(1.04,-1,10,'#ffa03a',1.4);tongue(.78,1,5,'#ffe89a',1.8);
          for(let i=0;i<5;i++){
            const f=(v*1.6+i*.22)%1,dx=(endX-hand[0])*f;
            const xx=hand[0]+dx,yy=mix(hand[1],endY,f)+(i%2?1:-1)*10*f;
            const length=5+9*f;
            stroke([[xx-length,yy+1],[xx-4,yy-2],[xx,yy-2],[xx+3,yy-5]],i%2?'#ffd36a':'#f28a3f',1);
          }
          for(let i=0;i<17;i++){
            const f=(t*2+i*.359)%1;
            const x=mix(hand[0],endX,.45+.64*f), y=mix(hand[1],endY,f)+Math.sin(i*2.4)*23*f-7*f;
            stroke([[x-2,y+1],[x+1,y-1]],i%2?'#ffd26b':'#ff9148');
          }
        });break;
      }
      case 12:{
        draw(.28,.94,v=>{
          const x=(primary.x+side.x)/2,y=(primary.y+side.y)/2-5;
          const spread=27*ease(window(.28,.49)), fade=1-window(.76,.94);
          for(let i=0;i<15;i++){
            const a=i*2.4+v*.5,xx=x+Math.cos(a)*spread,yy=y+Math.sin(a)*9-7*v;
            c.save();c.globalAlpha=(.23+(i%3)*.04)*fade;
            const r=4+i%6;shape([xx,yy],[[-r,-1],[-r+2,-4],[2,-5],[r,-2],[r-1,2],[0,4],[-r+1,2]],i%3?'#b690c6':'#896c9b');
            c.restore();
          }
        });break;
      }
      case 40:{
        draw(.22,.83,v=>{
          for(let i=0;i<3;i++){
            const f=v*1.7-i*.33;
            if(f<=0||f>=1)continue;
            const r=4+52*f;
            for(const k of [.1,2.5,4.65])oval(c,self.x,self.y,r,r*.34,'#d29bb9',1,k,k+.60);
          }
        });break;
      }
      case 28:case 51:{
        const triple=s.id===51;
        const at=triple?[250,91]:[primary.x,primary.y];
        draw(.17,.52,v=>{
          const exit=triple?[220,106]:[188,109];
          const loc=travel([68,103],exit,ease(Math.min(1,v*1.27))),n=triple?3:1;
          for(let j=0;j<n;j++){
            const x=loc[0]+(j-(n-1)/2)*6,y=loc[1]+Math.abs(j-(n-1)/2)*3;
            oval(c,x,y,8,2.5,earth[0],2);
            plume([x-3,y-1],(v*4+j*.28)%1,earth,11);
          }
        });
        draw(.43,.88,v=>{
          const r=9+Math.sqrt(v)*(triple?25:17);
          for(let j=0;j<(triple?3:1);j++){
            const a=j*TAU/3,x=at[0]+(triple?Math.cos(a)*10:0),y=at[1]+(triple?Math.sin(a)*4:0);
            oval(c,x,y,10*(1-v),4*(1-v),earth[0],2);
          }
          for(let i=0;i<8;i++){
            const a=i*TAU/8, k=triple?1-v:v, rr=r*(.48+.52*k);
            const pos=[at[0]+Math.cos(a)*rr,at[1]+Math.sin(a)*rr*.48];
            sigil('stone',pos,.30*(1-v),a+v,earth);
          }
        });break;
      }
      case 31:{
        for(const [j,start] of [.25,.46].entries())draw(start,start+.34,v=>{
          const at=[self.x,self.y],r=(j?97:74)*Math.sqrt(v);
          for(let i=0;i<15;i++){
            const a=i*TAU/15,aa=a+.29;
            const from=[at[0]+Math.cos(a)*r,at[1]+Math.sin(a)*r*.39];
            const mid=[at[0]+Math.cos(a+.12)*(r+3),at[1]+Math.sin(a+.12)*(r+3)*.39-1];
            const to=[at[0]+Math.cos(aa)*r,at[1]+Math.sin(aa)*r*.39];
            stroke([from,mid,to],earth[0],3);
            stroke([from,[mid[0],mid[1]-2],to],j?earth[1]:earth[2],1);
            if(i%3===0)sigil('stone',mid,.43*arc(v),a,earth);
          }
        });break;
      }
      case 34:{
        draw(.21,.77,v=>{
          const at=[(primary.x+side.x)*.5,(primary.y+side.y)*.5],length=8+21*Math.sin(v*Math.PI);
          for(let i=0;i<7;i++){
            const angle=i*TAU/7+.3;
            const pieces=[0,.32,.52,.72,1].map((f,j)=>[at[0]+Math.cos(angle)*length*f+(j%2?3:0),at[1]+Math.sin(angle)*length*f*.48]);
            stroke(pieces,earth[0],3);stroke(pieces,t<.50?'#ebcd6e':'#e6974f',1);
          }
        });
        draw(.36,.72,v=>{
          const at=[(primary.x+side.x)*.5,(primary.y+side.y)*.5];
          for(let j=0;j<5;j++){
            const offset=(j-2)*7, h=arc(v)*(29-Math.abs(j-2)*5), foot=[at[0]+offset,at[1]+(j%2)*3];
            shape(foot,[[-6,1],[-3,-h*.48],[0,-h],[3,-h*.73],[5,-h*.19],[7,1]],earth[0]);
            shape(foot,[[-2,-1],[0,-h*.87],[2,-h*.61],[2,-1]],j%2?'#e8a65d':'#ffe095');
          }
          plume(at,v,earth,29);
        });break;
      }
      case 44:{
        draw(.36,.94,v=>{
          const center=[(primary.x+side.x)*.5,(primary.y+side.y)*.5];
          const r=27*ease(window(.36,.50)),fade=1-window(.78,.94);
          for(let i=0;i<31;i++){
            const angle=i*2.4,distance=(.25+(i%8)*.10)*r;
            const x=Math.round(center[0]+Math.cos(angle)*distance),y=Math.round(center[1]+Math.sin(angle)*distance*.47);
            c.fillStyle=i%3?'#bb9543':'#deb65a';c.fillRect(x,y,Math.max(1,Math.round(3*fade)),1);
            if(i%4===0){c.fillStyle='#efdc90';c.fillRect(x,y-1,1,1);}
          }
        });break;
      }
      case 49:{
        draw(.34,.91,v=>{
          const endX=Math.min(274,self.x-5);
          for(let i=0;i<22;i++){
            const f=i/21,x=mix(176,274,f),y=mix(97,81,f)+Math.sin(i*3.4)*3;
            if(x>endX)continue;
            if(i%3===0){
              const h=2+(i%4), yy=y-3;
              c.save();c.globalAlpha=.34*(1-window(.75,.92));
              shape([x,yy],[[-7,0],[-4,-h],[2,-h-2],[6,-1],[3,2],[-4,2]],'#bd8ebf');c.restore();
            }
            c.fillStyle=i%3?'#a877a3':'#815785';c.fillRect(Math.round(x),Math.round(y),4,1);
          }
        });break;
      }
    }
    return;
  }
  switch(s.id){
    case 2:{
      const seed=['#69394f','#d68d74','#ffdf86'];
      function kernel(at,rotation){
        sigil('seed',at,1,rotation,seed);
        glint([at[0]-1,at[1]-2],2.4,seed[2]);
      }
      const rootAt=a=>[a.bounds?a.bounds[2]+2:a.x+8,a.y+1];
      const roots=rootAt(primary),nextRoots=rootAt(side);
      draw(.18,.40,v=>kernel(travel(self.launch||hand,roots,v,20),v*.6));
      function sapling(at,v){
        const h=6+12*ease(v);
        stroke([[at[0],at[1]+7],[at[0]-2,at[1]+3],[at[0]+1,at[1]+5-h]],seed[0],3);
        sigil('leaf',[at[0]-4,at[1]+8-h],.57,-2.6,[seed[0],leaf[1],seed[2]]);
        sigil('leaf',[at[0]+5,at[1]+4-h],.60,-.4,[seed[0],leaf[1],seed[2]]);
        glint([at[0]+1,at[1]+5-h],2.4,seed[2]);
      }
      draw(.40,.68,v=>sapling(roots,v));
      for(let i=0;i<3;i++)draw(.43+i*.043,.64+i*.04,v=>{
        const p=travel(roots,hand,v,9+i*3);sigil('water',p,i===0?.73:.46,Math.PI,['#365d61','#70dda1','#fff0a8']);
      });
      draw(.66,.79,v=>{const p=travel(roots,nextRoots,v,22);kernel(p,-v);leaves(p,v,leaf,3,5);});
      draw(.79,.97,v=>sapling(nextRoots,v));break;
    }
    case 5:{
      draw(.29,.51,v=>{
        if(v>.40&&v<.85){
          const q=(v-.40)/.45, tip=[hand[0]+1+3*q,hand[1]-2*q];
          stroke([[tip[0]-2,tip[1]+2],tip],'#ead8ac');
        }
      });
      for(let i=0;i<3;i++)draw(.455+i*.012,.64+i*.013,v=>rip([main[0]+i*4-4,main[1]+i*2],v,38-i*5,-.94,3.2,silver));
      draw(.515,.70,v=>{glint(main,11*(1-v));plume(main,v,silver,17);});break;
    }
    case 6:{
      // 发射前先点燃嘴边焰核；地面火带在喷口熄灭后继续吐出少量上升火星。
      draw(.14,.31,v=>{const x=hand[0]+3,y=hand[1];stroke([[x,y],[x+2+3*v,y-1]],'#ffd17a');});
      draw(.68,.94,v=>{
        for(let i=0;i<10;i++){const f=(v+i*.237)%1,x=164+(i*13)%86+3*f,y=104-(7+i%4)*f;
          glint([x,y],1.8*(1-f),'#ffd06a');}
      });break;
    }
    case 11:case 14:{
      const spiny=s.id===14,p=spiny?['#946d42','#dfb969','#fff0a7']:['#517a50','#a8ce87','#e7efbb'];
      const left=self.bounds?self.bounds[0]:self.x-7,body=chest(self);
      // 蛹本身提供壳的形状，短暂的切向反光从背侧掠过，眼睛始终露出。
      for(const start of [.26,.45])draw(start,start+.105,v=>{
        const x=left+1+3*v,y=body[1]+4-7*v;
        stroke([[x,y+2],[x+2,y],[x+3,y-1]],p[1]);
        if(v>.35&&v<.65)stroke([[x+2,y],[x+3,y-1]],p[2]);
      });
      break;
    }
    case 12:{
      const at=[(primary.x+side.x)*.5,(primary.y+side.y)*.5-9];
      draw(.18,.59,v=>{
        for(let j=0;j<2;j++)for(let i=0;i<12;i++){
          const f=phase(t,.18+i*.008+j*.038,.45+i*.009+j*.038);
          if(f<=0||f>=1)continue;
          const pos=travel([hand[0]-3,hand[1]-3], [at[0]+(i%5-2)*9,at[1]+(i%3)*3],f,18+j*10);
          c.fillStyle=i%4?'#cdadd9':'#faf1fa';c.fillRect(Math.round(pos[0]),Math.round(pos[1]),i%5?1:2,1);
        }
      });
      draw(.39,.88,v=>{
        for(let i=0;i<16;i++){
          const f=(v+i*.39)%1,x=at[0]+Math.cos(i*2.4)*29,y=at[1]-16+24*f;
          if(i%3===0){c.fillStyle='#856992';c.fillRect(Math.round(x)-1,Math.round(y),3,2);}
          c.fillStyle=i%3?'#ba8dcb':'#e9cef4';c.fillRect(Math.round(x),Math.round(y),i%5?1:2,i%4?1:2);
        }
      });break;
    }
    case 15:{
      draw(.20,.55,v=>{
        const tip=travel(hand,main,ease(window(.43,.52)));
        const d=3+6*arc(v);
        stroke([[tip[0],tip[1]],[tip[0]+d,tip[1]-1]],'#f2cfef');
        if(v>.4)stroke([[tip[0]+1,tip[1]+2],[tip[0]+d-2,tip[1]+1]],'#bd79bd');
      });
      break;
    }
    case 17:{
      draw(.18,.72,v=>{
        for(let i=0;i<4;i++){
          const f=v*1.80-i*.25;
          if(f<=0||f>=1)continue;
          const x=mix(hand[0],back.x+8,f),y=mix(hand[1],main[1],f);
          const radius=5+23*f;
          const pts=[];for(let j=0;j<=12;j++){const w=j/12;pts.push([x+Math.sin(w*Math.PI)*radius*.63,y+(w-.5)*radius*2]);}
          stroke(pts,'#568c9d',2);stroke(pts,'#d1f4e1',1);
          if(i%2===0){const k=f*6+i;sigil('leaf',[x+4,y+Math.sin(k)*radius],.47,k,leaf);}
        }
      });break;
    }
    case 20:{
      // 命中时嘴部与目标的近侧边缘相接，留下短促咬痕；门牙由拉达自己的动作提供。
      draw(.465,.63,v=>{
        const near=primary.torso?primary.torso[0]:main[0]-5;
        for(const sign of [-1,1]){
          const y=main[1]+sign*(4-2*arc(v));
          stroke([[near-2,y+sign*2],[near+2,y-sign]],'#eac89d');
        }
        if(v<.48)glint([near-1,main[1]],3.4*arc(v/.48),'#fff1bb');
      });break;
    }
    case 22:{
      // 回声顺着视线回到鸟喙，只显示两股水纹；复制后使用同一双路水炮画法。
      draw(.12,.37,v=>{
        const from=primary.emit||main,pos=travel(from,hand,ease(v),8);
        for(const side of [-1,1])stroke([[pos[0]+4,pos[1]+side*3],[pos[0]+1,pos[1]+side*2],[pos[0]-2,pos[1]+side]],'#a1d9ed');
      });
      break;
    }
    case 24:{
      draw(.24,.65,v=>{
        // 颈纹在原角色图上；凝视从头部前缘射向面向它的两只敌人。
        const origin=self.head||hand;
        for(const [i,dst] of [main,flank].entries()){
          const f=ease(window(.33,.51)),start=[origin[0]+2,origin[1]+i*2];
          if(f>0&&t<.58){
            const tip=travel(start,dst,f);stroke([start,tip],'#c29a61');
            const gl=travel(start,tip,.70);stroke([gl,tip],'#fbd38c');
          }
          if(t>.48&&t<.64){const u=window(.48,.64);const x=dst[0]-5+4*u,y=dst[1]-4;stroke([[x-2,y-2],[x,y],[x+2,y]],'#e8c78c');}
        }
      });break;
    }
    case 28:case 51:{
      const triple=s.id===51, center=triple?[250,91]:[primary.x,primary.y];
      draw(.43,.69,v=>{
        const n=triple?3:1;
        for(let i=0;i<n;i++){
          const a=i*TAU/3,xx=center[0]+(triple?Math.cos(a)*16:0), yy=center[1]+(triple?Math.sin(a)*6:0);
          plume([xx,yy],v,earth,triple?14:25);
          for(let j=0;j<4;j++){
            const dir=(j-1.5),x=xx+dir*9*v,y=yy-arc(v)*(j%2?14:8)+v*4;
            sigil('stone',[x,y],.53*(1-v),dir*v,earth);
          }
        }
      });
      break;
    }
    case 30:{
      for(const [i,hit] of [.40,.76].entries()){
        draw(hit-.12,hit+.105,v=>{
          const foot=travel([hand[0],self.y-5],main,ease(Math.min(1,v*1.9)),i?9:0);
          const angle=i?-.68:.36;
          rip([foot[0]-6,foot[1]+3],v,32,angle,3.4,colors['格斗']);
          if(v>.48&&v<.69)stroke([[main[0]-4,main[1]+(i?-3:2)],[main[0],main[1]]],'#ffdfa3');
        });
        draw(hit,hit+.14,v=>plume(main,v,colors['格斗'],i?21:15));
      }
      draw(.48,.67,v=>{
        for(let i=0;i<3;i++)stroke([[self.x-14+i*3,self.y+i],[self.x-10+i*3+4*v,self.y+i-1]],'#dcb386',1);
      });break;
    }
    case 31:{
      for(const start of [.25,.46])draw(start,start+.32,v=>{
        for(let i=0;i<7;i++){
          const a=i*TAU/7+.2, r=Math.sqrt(v)*(start<.3?74:97);
          const at=[self.x+Math.cos(a)*r,self.y+Math.sin(a)*r*.39];
          sigil('earth',[at[0],at[1]-2*arc(v)],arc(v)*.45,a*.08,earth);
        }
      });break;
    }
    case 33:{
      const at=chest(self);
      draw(.15,.66,v=>{
        for(let i=0;i<6;i++){
          const a=i*TAU/6+.8*v,f=(v*1.35+i*.13)%1,r=mix(24,5,f);
          const x=at[0]+Math.cos(a)*r,y=at[1]+Math.sin(a)*r*.88;
          stroke([[x+Math.cos(a)*5,y+Math.sin(a)*5],[x,y]],i%2?'#f7d989':'#bedabb',2);
        }
      });
      draw(.48,.83,v=>{
        const r=10*(1-v);
        for(let i=0;i<4;i++){const a=i*TAU/4+v*.25;oval(c,...at,5+r,5+r,'#ffe4a5',1,a+.16,a+.83);}
        glint([at[0]+7,at[1]-6],arc(v)*6,'#fff9cb');
      });break;
    }
    case 36:{
      draw(.16,.90,v=>{
        const x=(self.bounds?self.bounds[2]:self.x+8)+13,y=self.y-13;
        const strength=Math.min(1,v*4,(1-v)*6),h=18*strength;
        const impact=[x,y];
        // 透明光墙只有断续边光。击中处的折射短暂变亮，法弹仍以较小体积穿过。
        for(const sign of [-1,1]){
          const yy=y+sign*h;
          stroke([[x-3,yy-sign*2],[x+1,yy],[x+3,yy-sign*3]],'#cca5ca');
        }
        c.save();c.globalAlpha=.70*strength;
        stroke([[x-2,y-h+3],[x-2,y-5]],'#d5aed4');
        stroke([[x+2,y+3],[x+2,y+h-3]],'#efcbe0');
        const glide=y+h*(1-2*((t*1.6)%1));
        stroke([[x-2,glide+2],[x+2,glide-2]],'#f4deec');c.restore();
        const shot=window(.40,.59);
        if(shot>0&&shot<1){
          const pos=travel(primary.emit||main,impact,shot);sigil('psychic',pos,.58,shot*5,colors['超能力']);
        }
        draw(.58,.82,f=>{
          const through=travel(impact,chest(actors.ally),f);
          sigil('psychic',through,.27,f*4,['#93788c','#dfb4ce','#fce1ef']);
          if(f<.55){
            const r=f*24;
            for(const sign of [-1,1])stroke([[x,y+sign*r*.35],[x-2,y+sign*r*.65],[x,y+sign*r]],'#fbd6e8');
          }
        });
        draw(.80,.89,f=>glint(chest(actors.ally),2.5*arc(f),'#e4b4cf'));
      });break;
    }
    case 38:{
      const foxfire=['#5b478a','#8bd4e8','#fff4b8'];
      for(const [i,at] of [main,flank].entries()){
        draw(.16,.57,v=>{
          const origin=self.launch||hand;
          const pos=travel(origin,at,ease(v),i?9:24);
          const dir=i?1:-1;const tail=travel(origin,at,ease(Math.max(0,v-.09)),i?9:24);
          stroke([tail,[pos[0]-4,pos[1]-dir*3],pos],foxfire[1],2);
          sigil('flame',pos,.66,dir*.42,foxfire);
          glint([pos[0],pos[1]+1],2.6,foxfire[2]);
        });
        draw(.55,.78,v=>{
          const pts=[];for(let n=0;n<20;n++){const f=n/19,k=f*TAU*1.3+v*4;pts.push([at[0]+Math.cos(k)*(4+8*f)*arc(v),at[1]-4+Math.sin(k)*(2+4*f)]);}
          stroke(pts,i?'#fbd5a3':'#b4e9fe',1);
        });
      }break;
    }
    case 40:{
      for(let i=0;i<3;i++)draw(.21+i*.09,.54+i*.09,v=>{
        const pos=[hand[0]+8+24*v,hand[1]-6-9*arc(v)-i*2];
        sigil('note',pos,.31*arc(v),-.13,['#87566f','#e69eb9','#ffe6cf']);
      });break;
    }
    case 42:{
      draw(.23,.49,v=>{
        const at=[self.x-5,self.y-12];
        for(const d of [-1,1])rip([at[0]-7,at[1]+d*4],v,24,d*.35,2.2,['#685283','#a99bc8','#eae8ff']);
      });
      draw(.46,.59,v=>{
        const near=back.torso?back.torso[0]:rear[0]-5;
        stroke([[near-2,rear[1]-2],[near+1,rear[1]+1]],'#eed5bd');
        if(v<.42)glint([near,rear[1]],2.5,'#ffefcb');
      });
      for(let i=0;i<4;i++)draw(.52+i*.035,.73+i*.035,v=>{
        // 吸取落到当下的施法者身上，之后由大嘴蝠携带这股生命能量飞回。
          const pos=travel(rear,chest(self),v,6+i*2);
        sigil('water',pos,.39,Math.PI,['#456657','#77d58e','#f0ffac']);
      });
      draw(.74,.91,v=>{for(let i=0;i<3;i++){const a=i*TAU/3+v*4;glint([self.x+Math.cos(a)*10,self.y-8+Math.sin(a)*6],2.6*(1-v),'#abefa4');}});break;
    }
    case 44:{
      const bed=[(primary.x+side.x)*.5,(primary.y+side.y)*.5];
      draw(.20,.49,v=>{
        const bloom=self.head||hand;
        for(let i=0;i<11;i++){
          const u=phase(t,.20+i*.007,.40+i*.006);
          if(u<=0||u>=1)continue;
          const pos=travel(bloom,[bed[0]+(i%5-2)*5,bed[1]+(i%3)*2],u,16+(i%4)*2);
          c.fillStyle=i%3?'#b88939':'#f8d472';c.fillRect(Math.round(pos[0]),Math.round(pos[1]),2,1);
        }
      });
      for(const [i,dest] of [main,flank].entries())draw(.46+i*.05,.61+i*.05,v=>{
        const end=travel(bed,dest,Math.min(1,v*2));
        const pts=[bed,travel(bed,end,.42),travel(bed,end,.58),end];
        pts[1][1]-=4;pts[2][1]+=1;
        stroke(pts,'#d2a64c',2);stroke(pts,'#fff1ab');
      });break;
    }
    case 47:{
      const spores=['#82563c','#d6a85c','#fff3ad'];
      draw(.20,.48,v=>{
        for(let i=0;i<9;i++){
          const u=Math.max(0,v-i*.012), pos=travel(self.launch||hand,main,u,16);
          const a=i*2.4,width=arc(u)*(3+i%4);
          const x=Math.round(pos[0]+Math.cos(a)*width),y=Math.round(pos[1]+Math.sin(a)*width);
          c.fillStyle=spores[0];c.fillRect(x,y,2+i%2,2);
          c.fillStyle=spores[i%2+1];c.fillRect(x,y,2,1);
        }
      });
      draw(.47,.67,v=>{
        for(let i=0;i<6;i++){const a=i*TAU/6+v;glint([main[0]+Math.cos(a)*(4+8*v),main[1]-4+Math.sin(a)*5],2.5*(1-v),spores[2]);}
      });
      break;
    }
    case 49:{
      draw(.32,.94,v=>{
        const endX=Math.min(274,self.x-5),fade=1-window(.76,.94);
        if(self.x>178 && t<.64){
          for(let i=0;i<8;i++){
            const fall=(v*3.4+i/8)%1,x=self.x-4-fall*(15+i%3*4);
            const y=mix(self.y-9,84,fall*fall);
            c.fillStyle=i%3?'#af80ba':'#e1bddc';c.fillRect(Math.round(x),Math.round(y),2,1);
          }
        }
        for(let i=0;i<32;i++){
          const f=i/31,xx=mix(176,274,f);if(xx>endX)continue;
          const age=Math.min(1,(endX-xx)/44);
          const yy=mix(88,72,f)+age*12+Math.sin(i*3.6+v*3)*6;
          if(i%4===0){c.fillStyle='#855980';c.fillRect(Math.round(xx)-1,Math.round(yy),3,2);glint([xx,yy],1.8*fade,'#e3bddf');}
          else{c.fillStyle=i%3?'#ae79b2':'#d3a3ce';c.fillRect(Math.round(xx),Math.round(yy),i%5?1:2,1);}
        }
      });break;
    }
    case 53:{
      draw(.16,.72,v=>{
        // 三列锯齿形压缩波：由窄至宽，边缘的短刺给出尖啸方向。
        for(let i=0;i<4;i++){
          const f=v*1.90-i*.29;
          if(f<=0||f>=1)continue;
          const x=mix(hand[0],back.x+6,f),y=mix(hand[1],main[1],f),h=3+21*f;
          const pts=[];
          for(let j=0;j<=10;j++){
            const q=j/10;pts.push([x+Math.sin(q*Math.PI)*9+(j%2?4:-2)*f,y+(q-.5)*2*h]);
          }
          stroke(pts,'#855c79',3);stroke(pts,'#ffdcaa',1);
        }
      });
      for(const at of [main,flank,rear])draw(.51,.72,v=>{
        for(const side of [-1,1])stroke([[at[0]+side*6,at[1]-6],[at[0]+side*(8+4*v),at[1]-9],[at[0]+side*10,at[1]-5]],'#f5c2a3',1);
      });break;
    }
    case 55:{
      const top=primary.bounds?primary.bounds[1]:main[1]-9;
      const cast=[main[0]+1,top-5];
      // 封住的是下一次施法。读条在上方冻结，细小施法余光散掉，身体无需盖上锁牌。
      draw(.15,.84,v=>{
        const progress=Math.min(.63,ease(window(.15,.48))*.63);
        const x=Math.round(cast[0]-6),y=Math.round(cast[1]);
        c.fillStyle=t<.48?'#826c77':'#8b8494';c.fillRect(x,y,13,2);
        c.fillStyle=t<.48?'#eed2a8':'#bb9cc0';c.fillRect(x,y,Math.round(progress*13),1);
      });
      draw(.22,.49,v=>{
        const origin=self.launch||hand;
        const pos=travel(origin,cast,v,5),tail=travel(origin,cast,Math.max(0,v-.05),5);
        stroke([tail,pos],'#d6a4c7',1);glint(pos,2,'#f1d1de');
      });
      draw(.48,.65,v=>{
        for(const d of [-1,1])stroke([[cast[0]+2+d*(3+5*v),cast[1]-2-3*v],[cast[0]+2+d*(5+5*v),cast[1]-3-3*v]],'#dfb7cd');
      });break;
    }
    case 57:{
      for(const [i,at] of [main,flank].entries()){
        const hit=i?.76:.40,dir=i?-1:1;
        draw(hit-.11,hit+.12,v=>{
          const x=at[0]-14+17*ease(Math.min(1,v*2)),y=at[1]+dir*(6-12*v);
          rip([x-4,y],v,31,dir*.5,3.3,colors['格斗']);
          if(v<.6)stroke([[x-5,y+dir*3],[x+1,y+dir]],'#efad79');
        });
        draw(hit,hit+.13,v=>burst(c,...at,v,colors['格斗'],i?8:6));
      }
      draw(.52,.69,v=>{
        const pos=travel(main,flank,v,8);
        for(let i=0;i<2;i++)stroke([[pos[0]-5,pos[1]+i*4],[pos[0]+2,pos[1]+i*4+2]],'#efc489',1);
      });break;
    }
  }
}
