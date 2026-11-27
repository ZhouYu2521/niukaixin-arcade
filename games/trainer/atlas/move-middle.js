// 关都中段的主动招式。足点、受术者位置与主预览共用同一组演员。
const middleReplaceFront = new Set([59,61,62,64,65,67,68,70,73,75,76,78,80,82,83,85,87,89,91,93,94,95,97,99,101,103,105,106,107]);
const middleReplaceBack = new Set([59,62,73,76,89,94,99,101,106]);

// 穿过角色纵深的招式在演员后绘制，命中的前层只保留小范围接触光或真实投掷物。
const middleRearAction = new Set([61,62,64,65,67,70,75,76,78,80,82,83,85,87,89,91,93,94,95,97,101,103]);

function poseMiddleMove(s,t,a){
  if(s.slot!=='skill')return;
  const slide=(from,to,value)=>from+(to-from)*value;
  const progress=(lo,hi)=>{
    const f=Math.min(1,Math.max(0,(t-lo)/(hi-lo)));
    return f*f*(3-2*f);
  };
  const self=a.self,target=a.primary;
  if(s.id===62||s.id===67){
    const approach=progress(.005,.16),roll=progress(.36,.68);
    const ground=slide(103,96,approach);
    self.x=slide(142,192,approach);self.y=ground;
    delete self.walkDistance;
    if(t>.005&&t<.16)self.walkDistance=self.x-142;
    if(s.id===62){
      // 两人共同翻进敌群。目标在翻滚外侧，末段敲入地面。
      self.x+=48*roll;
      self.groundY=ground;
      self.y-=17*Math.sin(roll*Math.PI);
      // 第二名敌人站在落点外沿，抓握途中不会被它的碰撞间距推远。
      a.side.x=268+9*progress(.68,.79);a.side.y=119+4*progress(.68,.79);
      target.x=slide(215,263,roll);
      target.groundY=slide(93,103,roll);
      target.y=target.groundY-29*Math.sin(roll*Math.PI);
    }else{
      // 掷过肩头时留出一个身位的高度，越过肩后再落地。
      target.x=slide(215,143,roll);
      target.groundY=93;
      target.y=93-47*Math.sin(roll*Math.PI);
    }
    target.hurt=t>=.36&&t<.73;
    if(target.hurt)target.travelOffsetX=-12;
  }else if(s.id===59||s.id===85){
    // 前后两敌沿同一直线先后接触，不能等到冲过末敌才同时受击。
    const through=progress(.19,.64);
    const ground=slide(103,79,through);
    self.x=slide(68,282,through);
    self.y=ground;
    delete self.walkDistance;
    if(t>.19 && t<.395)self.walkDistance=self.x-68;
    for(const [i,key] of ['primary','back'].entries()){
      const o=a[key], contact=i?.535:.44;
      if(s.id===59)o.y=(i?81:93)+(i?-8:8)*progress(contact,contact+.14);
    }
  }else if(s.id===70){
    // 藤蔓收紧后把对方拽向自己。前肢腾起，着地时才恢复站姿。
    const drag=progress(.46,.73);
    target.x=slide(215,100,drag);
    target.groundY=slide(93,100,drag);
    target.y=target.groundY-5*Math.sin(drag*Math.PI);
    target.hurt=t>.43&&t<.77;
    if(target.hurt)target.travelOffsetX=-12;
  }else if(s.id===71){
    const enter=progress(.24,.51);
    target.x=slide(184,136,enter);
    delete target.walkDistance;
    if(t>.24&&t<.51)target.walkDistance=184-target.x;
  }else if(s.id===75){
    const approach=progress(.17,.43),push=progress(.49,.65);
    target.x=slide(166,122,approach)+30*progress(.485,.60);
    target.groundY=slide(96,76,push);
    target.y=target.groundY-5*Math.sin(push*Math.PI);
    target.hurt=t>=.49&&t<.66;
    if(target.hurt)target.travelOffsetX=-11;
    delete target.walkDistance;
    if(t>.17&&t<.43)target.walkDistance=166-target.x;
  }else if(s.id===91){
    // 接近后固定落点，在原地合壳、张壳。
    const travel=progress(.27,.42);
    self.x=slide(145,190,travel);self.y=slide(103,97,travel);
    delete self.walkDistance;
    if(t>.27 && t<.42)self.walkDistance=self.x-145;
    if(t>=.46&&t<=.88){
      // 持续夹住期间固定受害者，通用 Hurt 动作的后仰会将它带离壳口。
      target.x=215;target.y=93;
    }
    const [,frames,clip]=moveAnchors[91],closingFrame=nativeActionFrame(clip,t);
    if(closingFrame!==null&&self.walkDistance===undefined){
      // 闭壳素材有一张整体向前平移；固定壳口，否则会把被夹者先推出再拉回。
      const shutRight=frames[clip[0]+clip[2]][2];
      self.travelOffsetX=Math.min(0,shutRight-frames[closingFrame][2]);
    }
  }else if(s.id===78){
    // 路径加速的友军站在冲刺经过的相邻位置，终点保留在敌人侧面。
    a.ally.x=134;a.ally.y=108;
    const pass=progress(.19,.54);
    self.flightLane=true;
    self.x=slide(68,249,pass);
    self.y=103+23*progress(.19,.34)-15*progress(.35,.54);
    delete self.walkDistance;
    if(t>.19&&t<.54)self.walkDistance=181*pass;
  }else if(s.id===95){
    // 两次蓄力来自同一名投石者，受击反应由大岩蛇单独播放。
    target.x=215;
    const [offset,hit,ticks]=moveAnchors[s.targetId||75][3];
    for(const release of [.165,.335]){
      const frame=nativeActionFrame([offset,[release-.105,release,release+.012,release+.065],hit,ticks],t);
      if(frame!==null)target.frameOverride=frame;
    }
  }else if(s.id===101){
    // 从阵外滚入再引爆，爆心停在三名对手之间。
    const roll=progress(.045,.41);
    self.x=slide(90,160,roll);self.y=slide(110,103,roll);
    if(t>.045&&t<.41)self.walkDistance=70*roll;
  }else if(s.id===106){
    // 地面两步助跑，越过前排，后排身前留足原生踢腿帧的伸展空间。
    target.visible=true;target.x=177;
    const run=progress(.01,.135),jump=progress(.145,.50);
    self.x=108+26*run+90*jump;
    self.groundY=103-3*run-15*jump;
    self.y=self.groundY-48*Math.sin(jump*Math.PI);
    if(t>.01&&t<.135)self.walkDistance=26*run;
  }
  if(s.id===59){
    // QuickStrike 自带冲刺平移。舞台路径已经承载了这段距离，逐帧把身体对回脚点。
    const [,frames,clip]=moveAnchors[59],frame=nativeActionFrame(clip,t);
    if(frame!==null&&self.walkDistance===undefined){
      const box=frames[frame],rest=frames[0];
      self.travelOffsetX=Math.round((rest[0]+rest[2]-box[0]-box[2])/2);
    }
  }
}

function drawMiddleMove(c,s,e,t,layer,a,art){
  if(s.slot!=='skill'||!middleReplaceFront.has(s.id)||t<=0||t>=1)return;
  const {colors,phase,mix,ease,arc,TAU,line,oval,poly,spark,glyph,debris,burst,chest}=art;
  const self=a.self, target=a.primary, hand=self.emit||[self.x+8,self.y-11], hit=chest(target);
  const palette=colors[e.type];
  const fire=['#8e3340','#ff673c','#fff195'], leaf=['#345c46','#75be57','#ebfa9c'];
  const spirit=['#563e7c','#ac77de','#ffedfd'];
  const water=['#26558b','#53c3e9','#d4ffff'], cold=['#396b9b','#70dbf7','#f4ffff'];
  const sand=['#644735','#ab824e','#ffe1a0'], ink=['#413a69','#8167b4','#edc2ff'];
  const v=(start,end)=>phase(t,start,end);
  function stroke(pts,p,w=3){line(c,pts,p[0],w+2);line(c,pts,p[1],w);line(c,pts,p[2],1);}
  function curve(from,to,lift,count=12){
    const path=[];
    for(let i=0;i<=count;i++){
      const f=i/count;
      path.push([mix(from[0],to[0],f),mix(from[1],to[1],f)-Math.sin(f*Math.PI)*lift]);
    }
    return path;
  }
  function ring(x,y,rx,ry,p,beg=0,end=TAU){
    oval(c,x,y,rx,ry,p[0],3,beg,end);oval(c,x,y-1,rx,ry,p[1],2,beg,end);
    oval(c,x,y-2,rx,ry,p[2],1,beg,end);
  }
  function nearEdge(pose){
    const [x,y]=chest(pose);
    return [pose.bounds ? pose.bounds[0]-1 : x-6,y+2];
  }
  function streak(x,y,angle,length,color){
    const dx=Math.cos(angle),dy=Math.sin(angle);
    line(c,[[x-dx*length,y-dy*length],[x-dx*2,y-dy*2]],color,1);
  }
  function dust(x,y,u,p,r){if(u>0&&u<1)debris(c,x,y,u,p,r,12,true);}
  function contact(x,y,u,p,r){if(u>0&&u<1)burst(c,x,y,u,p,r);}
  function lash(from,to,f,p,coils,lift,width){
    if(f<=0||f>=1)return;
    const reach=Math.min(1,f*4,(1-f)*6);
    const tip=[mix(from[0],to[0],reach),mix(from[1],to[1],reach)];
    const path=curve(from,tip,lift*arc(f));
    path.forEach((pt,i)=>{pt[1]+=Math.sin(i*.64+f*13)*Math.sin(i*Math.PI/12)*3;});
    stroke(path,p,width);
    if(reach===1)for(let i=0;i<coils;i++)ring(tip[0],tip[1]+i*3-2,9-i,4,p,-.45,4.9);
  }
  function impactFall(x,y,u,r,p){
    if(u<=0||u>=1)return;
    const amplitude=arc(u), radius=r*Math.sqrt(u);
    ring(x,y,radius,radius*.29,p);
    for(let i=0;i<8;i++){
      const k=i*TAU/8, xx=x+Math.cos(k)*radius*.78,yy=y+Math.sin(k)*radius*.29;
      glyph(c,'stone',xx,yy-amplitude*(7+i%3*3),amplitude*.49,k+u,p);
    }
  }
  if(layer==='back'){
    if(s.id===59){
      const f=v(.16,.62);if(!f||f===1)return;
      const body=chest(self),extent=15+28*arc(f);
      for(let i=0;i<4;i++){
        const y=body[1]+[-8,-1,5,8][i];
        const startX=body[0]-(i===0?6:9);
        const len=extent*[.7,1,.77,.42][i]*(.85+.15*Math.sin(f*19+i));
        const tip=[startX-len,y+(i-1)*3+2*Math.sin(f*16+i)];
        const pts=[[startX+2,y-2],[startX-6,y-4],[tip[0]+9,tip[1]],[tip[0]+5,tip[1]-2],tip,[startX-8,y+2],[startX,y+2]];
        poly(c,pts,fire[0]);poly(c,[pts[0],pts[1],pts[2],tip,pts[5]],fire[1]);
        line(c,[[startX-4,y-1],[startX-11,y-1],[tip[0]+7,tip[1]]],fire[2],1);
        const q=(f*2.2+i*.23)%1;
        glyph(c,'flame',tip[0]-q*8,tip[1]+3-8*q,.31*(1-q),-1.15,fire);
      }
    }else if(s.id===73){
      const p=['#59405d','#bf829d','#f6c9be'];
      for(const [i,key] of ['primary','back','side'].entries()){
        const q=v(.18+i*.04,.89+i*.02);if(!q||q===1)continue;
        const o=a[key],body=chest(self);
        const src=[body[0]+[-4,2,6][i],body[1]+[6,0,9][i]],end=[o.x-4,o.y-4];
        const reach=Math.min(1,q*4,(1-q)*6);
        const tip=[mix(src[0],end[0],reach),mix(src[1],end[1],reach)];
        const pts=curve(src,tip,[7,18,-8][i]*arc(q));
        pts.forEach((pt,n)=>{pt[1]+=Math.sin(n*.65+q*9+i)*Math.sin(n*Math.PI/12)*2;});
        line(c,pts.slice(0,7),p[0],4);line(c,pts,p[0],2);line(c,pts.slice(0,9),p[1],2);line(c,pts.slice(6),p[1],1);
        for(const n of [3,6,8]){const [x,y]=pts[n];line(c,[[x,y+1],[x+2,y+1]],p[2],1);}
      }
    }else if(s.id===76){
      const f=v(.32,.84);if(!f||f===1)return;
      for(let i=0;i<9;i++){
        const k=i*TAU/9+.14,r=(47+i%3*7)*ease(phase(f,0,.49));
        const x=self.x,y=self.y,dx=Math.cos(k)*r,dy=Math.sin(k)*r*.42;
        const path=[[x+dx*.20,y+dy*.20],[x+dx*.43-3,y+dy*.44+2],[x+dx*.52+3,y+dy*.58-2],[x+dx*.75-2,y+dy*.70+2],[x+dx,y+dy]];
        line(c,path,sand[0],4);line(c,path.slice(2),sand[2],1);
      }
      impactFall(self.x,self.y,f,66,sand);
    }else if(s.id===89){
      const f=v(.21,.94);if(!f||f===1)return;
      const rr=34*ease(phase(f,0,.38))*(1-.3*phase(f,.78,1));
      const pts=[];for(let i=0;i<27;i++){
        const k=i*TAU/27, ripple=.90+.11*Math.sin(k*5+f*6);
        pts.push([self.x+Math.cos(k)*rr*ripple,self.y+Math.sin(k)*rr*.28*ripple]);
      }
      poly(c,pts,'#5b426c');line(c,[...pts,pts[0]],'#a176a5',2);
      for(let i=0;i<5;i++){
        const k=i*2.399;const x=self.x+Math.cos(k)*rr*.65,y=self.y+Math.sin(k)*rr*.17;
        oval(c,x,y,5,2,'#d89bc4',1,.2,2.85);
      }
    }else if(s.id===94){
      const f=v(.22,.94);if(!f||f===1)return;
      const cx=(target.x+a.side.x)/2,cy=(target.y+a.side.y)/2;
      const r=32*ease(phase(f,0,.38))*(1-ease(phase(f,.80,1)));
      const pts=[];for(let i=0;i<24;i++){
        const k=i*TAU/24,pr=r*(i%2?.83:1);
        pts.push([cx+Math.cos(k)*pr,cy+Math.sin(k)*pr*.38]);
      }
      poly(c,pts,ink[0]);oval(c,cx,cy,r*.76,r*.22,ink[1],2,.2,5.6);
    }else if(s.id===101){
      impactFall(self.x,self.y,v(.48,.85),72,fire);
    }else if(s.id===62||s.id===99||s.id===106){
      const end=s.id===106?a.back:target;
      const time=s.id===62?.68:.52;
      impactFall(end.x,end.y,v(time,time+.34),s.id===62?40:s.id===99?28:17,s.id===62?water:sand);
    }
  }
  if(layer !== (middleRearAction.has(s.id)?'back':'front'))return;
  switch(s.id){
    case 59: { // 风速狗 · 闪焰冲锋
      [a.primary,a.back].forEach((o,i)=>{
        const [x,y]=nearEdge(o),q=v(.43+i*.085,.62+i*.085);
        if(q>0&&q<1){spark(c,x,y+2,4*arc(q),fire[2]);dust(x,y+4,q,fire,9);}
      });
      const q=v(.69,.84);if(q>0&&q<1)dust(self.x-7,self.y,q,fire,8);break;
    }
    case 61: { // 腹纹向外推动空气，角色自己的腹部花纹始终可见。
      for(let i=0;i<3;i++){
        const q=v(.18+i*.075,.54+i*.075);
        if(!q||q===1)continue;
        const start=chest(self),end=nearEdge(target);
        const x=mix(start[0]+6,end[0],q),y=mix(start[1]+3,end[1]+2,q);
        const r=3+6*arc(q);
        oval(c,x,y,r*.6,r,spirit[0],2,-1.35,1.32);
        oval(c,x+1,y,r*.6,r,spirit[2],1,-1.35,1.32);
      }break;
    }
    case 62: { // 蚊香泳士 · 深渊翻滚
      const q=v(.30,.69);if(q>0&&q<1){
        const cx=(self.x+target.x)/2,cy=(self.y+target.y)/2-11,r=16+8*arc(q);
        for(let i=0;i<3;i++){
          const k=i*TAU/3+q*11;ring(cx,cy,r,r,palette,k,k+1.4);
          glyph(c,'water',cx+Math.cos(k)*r,cy+Math.sin(k)*r,.49,k,water);
        }
      }
      const splash=v(.65,.90);if(splash>0&&splash<1)for(let i=0;i<11;i++){
        const k=(i/10)*Math.PI;
        glyph(c,'water',target.x+Math.cos(k)*35*splash,target.y-Math.sin(k)*32*arc(splash),.74*(1-splash),k-1.5,water);
      }
      contact(target.x,target.y-4,v(.67,.83),water,21);break;
    }
    case 64: { // 绿光从足下回升，原地与友方身后只留下折返的空间细纹。
      const f=v(.15,.60);
      if(!a.onlyRecoveryPort&&f>0&&f<1){
        for(let i=0;i<8;i++){
          const q=(f+i*.135)%1,dx=(i%2?-1:1)*(6+i%3*2);
          const x=self.x+dx*(1-.38*q),y=self.y-3-q*21;
          line(c,[[x,y],[x+Math.sign(dx),y+3]],i%3?'#91d9b1':'#e4ffce',1);
        }
      }
      const points=a.recoveryPoints??[{x:68,y:self.y},{x:20,y:self.y}];
      for(const [i,{x:xx,y:yy}] of points.entries()){
        const q=v(.56+i*.075,.76+i*.075);if(!q||q===1)continue;
        const w=9*arc(q);oval(c,xx,yy,3+w,2+w*.22,spirit[1],1);
        for(const side of [-1,1])line(c,[[xx+side*w,yy-3],[xx+side*(w-2),yy-18],[xx+side*w,yy-25]],spirit[2],1);
      }break;
    }
    case 65: { // 压力从目标轮廓外同时收紧，在身体后方短暂对合。
      const f=v(.19,.72);if(!f||f===1)break;
      const [x,y]=hit,r=22-12*ease(phase(f,.10,.56)),h=12;
      for(const side of [-1,1]){
        const q=side*r;
        line(c,[[x+q+side*4,y-h],[x+q,y-4],[x+q,y+4],[x+q+side*4,y+h]],spirit[1],2);
        line(c,[[x+q,y-4],[x+q,y+4]],spirit[2],1);
      }
      const snap=v(.49,.61);
      if(snap>0&&snap<1)for(const side of [-1,1]){
        streak(x+side*(r+8*snap),y+1,side>0?0:Math.PI,5,spirit[2]);
      }break;
    }
    case 67: { // 豪力 · 地球上投
      const f=v(.33,.68);
      if(f>0&&f<1){
        const path=curve([215,83],[143,83],47);
        const last=Math.max(1,Math.round(f*(path.length-1)));
        stroke(path.slice(Math.max(0,last-5),last+1),['#674737','#df9d5f','#fff0b4'],2);
      }
      dust(target.x,target.y,v(.65,.89),sand,29);
      contact(target.x,target.y-3,v(.67,.85),palette,20);break;
    }
    case 68: { // 四只真正的拳由 PMD 动作伸出，空气在接触点以后才爆开。
      const at=nearEdge(target),f=v(.37,.54);
      if(f>0&&f<1)for(let i=-1;i<=1;i++){
        const q=phase(f,.12,1),x=mix(hand[0],at[0],q),y=mix(hand[1],at[1],q)+i*3;
        streak(x,y,.13*i,5+3*arc(f),palette[2]);
      }
      const clap=v(.49,.65);
      if(clap>0&&clap<1){
        spark(c,at[0],at[1],5*arc(clap),palette[2]);
        for(const side of [-1,1]){
          const x=at[0]+8*clap,y=at[1]+side*(5+12*clap);
          streak(x,y,side*1.1,5,palette[1]);
        }
      }
      for(const [i,o] of [a.back,a.side].entries()){
        const q=v(.52+i*.025,.78+i*.025);if(!q||q===1)continue;
        const dest=nearEdge(o),x=mix(hit[0]+7,dest[0],ease(q)),y=mix(hit[1],dest[1],ease(q));
        const pts=curve([x-10,y-5+i*3],[x+2,y+4+i*3],4);line(c,pts,palette[1],2);line(c,pts.slice(4),palette[2],1);
      }break;
    }
    case 70: { // 藤梢低位扣住目标，回拖时能看到对方头部与前肢。
      const p=leaf,f=v(.18,.90);
      const tip=[target.x-2,target.y-4];
      lash(hand,tip,f,p,1,12,2);
      if(f>.22&&f<.90)for(let i=0;i<3;i++){
        const q=(i+1)/4,xx=mix(hand[0],tip[0],q), yy=mix(hand[1],tip[1],q)-Math.sin(q*Math.PI)*12*arc(f);
        line(c,[[xx-3,yy-4],[xx,yy]],p[1],2);
      }break;
    }
    case 73: { // 毒刺水母 · 三条触手分别扣住三名敌人
      const p=['#684b65','#c089a3','#f5cec1'];
      for(const [i,key] of ['primary','back','side'].entries()){
        const f=v(.32+i*.035,.86+i*.02);if(!f||f===1)continue;
        const o=a[key],r=5*arc(f);
        oval(c,o.x-2,o.y-3,r,2,p[0],2,-.20,3.75);
        oval(c,o.x-2,o.y-4,r,2,p[1],1,-.20,3.75);
      }break;
    }
    case 75: { // 原生滚石就是主角，只有落地滚痕和碎石跟随它。
      const f=v(.29,.70);if(!f||f===1)break;
      const left=self.bounds?self.bounds[0]:self.x-11;
      for(let i=0;i<3;i++){
        const q=(f+i/3)%1,x=left-2-q*13,y=self.y-1-(i%2)*2-Math.sin(q*Math.PI)*4;
        line(c,[[x-4,y+1],[x,y]],i%2?sand[1]:sand[2],1);
      }
      dust(left,self.y,v(.40,.63),sand,13);break;
    }
    case 76: { // 隆隆岩 · 三处地层不同步隆起
      for(const [i,k] of ['primary','back','side'].entries()){
        const b=a[k], f=v(.44+i*.025,.69+i*.025);
        if(!f||f===1)continue;
        for(let j=-1;j<2;j++){
          const x=b.x+j*6,y=b.y,r=arc(f)*(j===0?18:11);
          poly(c,[[x-5,y],[x-3,y-r*.6],[x+2,y-r],[x+5,y-r*.64],[x+6,y]],sand[0]);
          poly(c,[[x-3,y-r*.58],[x+2,y-r],[x+3,y-r*.73],[x,y-r*.35]],sand[2]);
        }
        dust(b.x,b.y,f,sand,16);
      }break;
    }
    case 78: { // 烈焰马 · 侧掠、友军加速
      const p=['#4b6284','#93d8d2','#ffefad'],f=v(.18,.70);
      if(!a.onlyAllySpeed&&f>0&&f<1)for(let i=0;i<4;i++){
        const xx=self.x-10-i*8, yy=self.y-10+(i%2?4:-5);
        stroke([[xx-14,yy],[xx-4,yy],[xx+2,yy-3]],p,2);
        if(i%2===0)glyph(c,'flame',xx,yy+7,.44,-1.1,fire);
      }
      const q=v(.34,.78);
      if(q>0&&q<1)for(const ally of a.pathAllies??[a.ally])for(let i=0;i<2;i++){
        const x=ally.x-12+i*7+9*q,y=ally.y-8;
        line(c,[[x-7,y+7],[x-3,y+7],[x,y+6]],p[2],1);
      }break;
    }
    case 80: { // 混乱的细微涟漪向外散去。恢复清明由角色表情完成。
      const f=v(.16,.77);if(!f||f===1)break;
      const [x,y]=self.head||chest(self);
      for(let i=0;i<3;i++){
        const q=phase(f,i*.12,.67+i*.12);if(!q||q===1)continue;
        const dx=(i%2?1:-1)*(7+13*q),yy=y-1-9*q;
        const pts=[];for(let j=0;j<7;j++)pts.push([x+dx+j-3,yy+Math.sin(j*.9+q*8)*2*(1-q)]);
        line(c,pts,spirit[1+i%2],1);
      }break;
    }
    case 82: { // 每束磁脉冲沿锁定的三点接力，弧段止于目标边缘。
      const relay=['primary','side','back'];
      for(const [i,key] of relay.entries()){
        const q=v(.32+i*.105,.55+i*.105);if(!q||q===1)continue;
        const from=i?chest(a[relay[i-1]]):hand, to=nearEdge(a[key]);
        const dx=to[0]-from[0],dy=to[1]-from[1],len=Math.max(1,Math.hypot(dx,dy));
        for(let j=0;j<2;j++){
          const pos=phase(q,j*.09,.86+j*.09),x=mix(from[0],to[0],pos),y=mix(from[1],to[1],pos);
          const flank=3+4*arc(pos),pts=[];
          for(let n=-4;n<=4;n++){
            const w=n/4,along=(1-w*w)*3;
            pts.push([x+dx/len*along-dy/len*w*flank,y+dy/len*along+dx/len*w*flank]);
          }
          line(c,pts,j?'#aaf4ed':'#4fb8ca',j?1:2);
        }
      }break;
    }
    case 83: { // 葱来自演员自己的挥动帧，风痕只沿手外的两段切线掠过。
      for(const [i,at] of [.22,.49].entries()){
        const q=v(at,at+.28);if(!q||q===1)continue;
        const p=self.hand||hand,side=i?-1:1;
        const center=[p[0]+2,p[1]-2],sweep=side*(q*2.2-.9);
        oval(c,...center,13,10,leaf[1],2,sweep-.48,sweep+.24);
        oval(c,...center,15,11,leaf[2],1,sweep-.22,sweep+.18);
      }break;
    }
    case 85: { // 嘟嘟利 · 三喙交替切入同一贯穿线
      const f=v(.17,.69);if(!f||f===1)break;
      const tip=[hand[0]+11,hand[1]],from=[hand[0]+1,hand[1]+1];
      for(let i=0;i<3;i++){
        const path=[];for(let j=0;j<=9;j++){const g=j/9,k=g*5+f*15+i*TAU/3;
          path.push([mix(from[0],tip[0],g),mix(from[1],tip[1],g)+Math.sin(k)*(1-g)*4]);}
        line(c,path,i%2?'#ddbd7b':'#fff8d6',1);
      }
      break;
    }
    case 87: { // 冰线绕过角色遮罩，冻结读在低位结霜与地面碎冰上。
      const end=chest(a.back),u=v(.38,.66);
      if(u>0&&u<1){
        const head=ease(phase(u,0,.37)),tail=ease(phase(u,.50,1));
        const pts=[];
        for(let j=0;j<=22;j++){const f=mix(tail,head,j/22);
          pts.push([mix(hand[0],end[0]+14,f),mix(hand[1],end[1],f)+(j%2?1:-1)*arc(j/22)]);
        }
        line(c,pts,cold[0],3);line(c,pts,cold[2],1);
        for(let j=3;j<21;j+=4){const [x,y]=pts[j],dir=j%2?1:-1;line(c,[[x-2,y],[x+2,y+dir*3],[x+4,y]],cold[1],1);}
      }
      const f=v(.47,.83);
      if(f>0&&f<1)for(const o of [target,a.back]){
        for(const dir of [-1,1]){const x=o.x+dir*8,y=o.y+1,h=6*arc(f);
          poly(c,[[x-3,y],[x+dir*3,y-h],[x+4,y]],cold[1]);line(c,[[x+dir*3,y-h],[x+4,y]],cold[2],1);}
      }break;
    }
    case 89: { // 臭臭泥 · 熔化体块落入泥潭，气泡在池面破开
      const f=v(.18,.94);if(!f||f===1)break;
      for(let i=0;i<8;i++){
        const q=(f*1.32+i*.319)%1,dx=Math.sin(i*2.4);
        const x=self.x+dx*(7+q*20),y=self.y-16+q*18;
        if(q<.75)glyph(c,'mud',x,y,(.5-.28*q)*Math.min(1,(1-f)*6),.5*q,['#5b3b64','#ae79b4','#eac6ea']);
        else oval(c,x,self.y+1,1+(q-.75)*15,2,'#deb4d8',1);
      }break;
    }
    case 91: { // PMD 闭壳帧抱住目标边缘，两侧水丝被压出再滴落。
      for(const at of [.45,.79]){
        const q=v(at,at+.15);if(!q||q===1)continue;
        const [x,y]=nearEdge(target);
        for(const dir of [-1,1]){
          const xx=x+dir*(3+8*q),yy=y+4-4*arc(q)+4*q*q;
          line(c,[[xx-dir*3,yy-2],[xx,yy]],water[1],2);
          c.fillStyle=water[2];c.fillRect(Math.round(xx),Math.round(yy),1,1);
        }
      }break;
    }
    case 93: { // 鬼手使用本体出招帧。两个虚影轨迹越过前排抵达后排身侧。
      const b=chest(a.back);
      for(const side of [-1,1]){
        const q=v(side<0?.21:.25,side<0?.69:.73);if(!q||q===1)continue;
        const from=self.hand||hand,to=[b[0]+side*9,b[1]+2],lift=side<0?19:8;
        const h=ease(phase(q,0,.63)),tail=ease(phase(q,.16,.85)),pts=[];
        for(let j=0;j<=12;j++){const f=mix(tail,h,j/12);pts.push([mix(from[0],to[0],f),mix(from[1],to[1],f)-Math.sin(f*Math.PI)*lift]);}
        line(c,pts,ink[1],2);line(c,pts.slice(-4),ink[2],1);
      }break;
    }
    case 94: { // 暗影以敌方脚下为中心收缩，敌人的面部保留原像素。
      const f=v(.30,.87);if(!f||f===1)break;
      for(const [i,o] of [target,a.side].entries()){
        const q=phase(f,i*.12,.87+i*.12),open=arc(q);if(!open)continue;
        for(const dir of [-1,1]){
          const x=o.x+dir*10,y=o.y+2;
          poly(c,[[x-4,y],[x+dir*(4+3*q),y-12*open],[x+dir*3,y-3],[x+4,y]],ink[0]);
          line(c,[[x+dir*5,y-7*open],[x+dir*3,y-3]],ink[1],1);
        }
      }break;
    }
    case 95: { // 大岩蛇 · 两发被吸收的攻击在岩节中累积，沿来路释放
      for(const [i,at] of [.31,.48].entries()){
        const f=v(at-.145,at);
        if(f>0&&f<1){
          const port=moveAnchors[s.targetId||75][3][4],from=[target.x-port[0],target.y-7+port[1]];
          glyph(c,'stone',mix(from[0],self.x+7,f),mix(from[1],self.y-14,f)-arc(f)*7,.7,f*4,sand);
        }
        contact(self.x+8,self.y-15,v(at,at+.09),sand,12);
        if(t>at&&t<.73)for(let j=0;j<3;j++){
          const x=self.x-8+j*7,y=self.y-7-i*7;
          line(c,[[x,y],[x+3,y-4],[x+6,y-3]],['#f6ba60','#ffefaa'][i],2);
        }
      }
      const f=v(.65,.91);if(f>0&&f<1){
        const tip=[mix(hand[0],a.back.x+14,ease(phase(f,0,.41))),mix(hand[1],a.back.y-10,ease(phase(f,0,.41)))];
        for(let i=-1;i<=1;i++)stroke(curve([hand[0],hand[1]+i*5],tip,i*4),['#79574c','#d69c65','#fff5bd'],2);
        dust(tip[0],tip[1],f,sand,16);
      }break;
    }
    case 97: { // 梦境从睡眠目标流向施法者真实的手，原图里的摆锤无需另画。
      const owner=self.hand||hand;
      for(let i=0;i<6;i++){
        const q=v(.28+i*.034,.62+i*.034);if(!q||q===1)continue;
        const at=f=>[mix(hit[0],owner[0],f),mix(hit[1]-3,owner[1],f)-Math.sin(f*Math.PI)*(10+i%3*6)];
        line(c,[at(Math.max(0,q-.06)),at(q)],spirit[1],2);
        const [x,y]=at(q);c.fillStyle=spirit[2];c.fillRect(Math.round(x),Math.round(y),2,1);
      }break;
    }
    case 99: { // 真钳挥落带动水滴，冲击发生在受击者足侧。
      const f=v(.33,.57);
      if(f>0&&f<1){
        const [x,y]=self.hand||hand;
        for(let i=0;i<3;i++){
          const xx=x-3-i*3,yy=y-2-i*3;
          streak(xx,yy,.82,4+i,water[i%2+1]);
        }
      }
      const q=v(.49,.75);if(q>0&&q<1)for(let i=0;i<8;i++){
        const k=(i+.3)/8*Math.PI,x=target.x+Math.cos(k)*20*q,y=target.y+1-Math.sin(k)*12*arc(q);
        streak(x,y,k,3,water[i%2+1]);
      }break;
    }
    case 101: { // 顽皮雷弹 · 壳缝蓄压、白热核、烟冠
      const f=v(.16,.50);
      if(f>0&&f<1){ring(self.x,self.y-11,9+4*f,2+2*f,['#80394c','#ff7959','#fff7b3']);spark(c,self.x+8,self.y-12,3+7*f**2,fire[2]);}
      const u=v(.46,.84);if(u>0&&u<1){
        for(let i=0;i<12;i++){
          const k=i*TAU/12,r=(16+(i%3)*7+26)*ease(u);
          const x=self.x+Math.cos(k)*r,y=self.y-13+Math.sin(k)*r*.74;
          const rr=(.45+.78*arc(u))*(1-phase(u,.70,1));
          glyph(c,'smoke',x,y,rr,k,['#713f4a','#d77a56','#ffdc91']);
          if(i%3===0)line(c,[[x,y],[x+Math.cos(k)*10*(1-u),y+Math.sin(k)*9*(1-u)]],fire[2],2);
        }
        contact(self.x,self.y-14,phase(u,0,.7),fire,39);
      }break;
    }
    case 103: { // 三个头轮流放出短促的念波，各自终止在一名敌人身侧。
      for(const [i,id] of ['primary','side','back'].entries()){
        const head=self.head||hand,from=[head[0]+(i-1)*3,head[1]+(i%2?2:-2)],to=nearEdge(a[id]);
        const q=v(.22+i*.055,.65+i*.055);if(!q||q===1)continue;
        const h=ease(phase(q,0,.77)),tail=ease(phase(q,.19,1));
        const pts=[];for(let j=0;j<=9;j++){
          const u=mix(tail,h,j/9);pts.push([mix(from[0],to[0],u),mix(from[1],to[1],u)-Math.sin(u*Math.PI)*(i-1)*10]);
        }
        line(c,pts,spirit[1],1);
        const [x,y]=pts.at(-1);oval(c,x,y,2+arc(q)*2,3+arc(q)*2,spirit[2],1,-1.2,1.2);
      }break;
    }
    case 105: { // 嘎啦嘎啦 · 骨头投出与实际回到手中的两条窄轨
      const endBody=chest(a.back),to=a.boomerangEnd??[endBody[0]+13,endBody[1]-1];
      for(let i=0;i<2;i++){
        const f=i?v(.55,.88):v(.20,.55);if(!f||f===1)continue;
        const from=i?to:(self.launch||self.hand),end=i?self.hand:to,q=ease(f);
        const x=mix(from[0],end[0],q),y=mix(from[1],end[1],q)-arc(q)*(i?-5:9);
        const tail=Math.max(0,q-.075);
        const xx=mix(from[0],end[0],tail),yy=mix(from[1],end[1],tail)-arc(tail)*(i?-5:9);
        line(c,[[xx,yy],[x,y]],'#e3d7b6',1);
        glyph(c,'bone',x,y,.72,f*10,['#755849','#d6bd95','#fffadd']);
        for(const enemy of a.boomerangTargets??[a.primary,a.back]){
          const center=chest(enemy), distance=Math.abs(x-center[0]);
          if(distance<14) spark(c,center[0],center[1],3+(1-distance/14)*6,sand[2]);
        }
      }break;
    }
    case 106: { // 飞腿郎 · 后排飞膝，空中折腿与落点方向相同
      const f=v(.16,.60);
      if(f>0&&f<1){
        const b=chest(self);
        for(let i=0;i<3;i++){
          const xx=b[0]-9-i*5,yy=b[1]+3+i*3;
          line(c,[[xx-8,yy+(f<.52?6:-5)],[xx-3,yy+1],[xx,yy]],i===1?palette[2]:palette[1],1);
        }
      }
      const q=v(.48,.68);
      if(q>0&&q<1){
        const b=chest(a.back),xx=b[0]-6,yy=b[1]+4;
        spark(c,xx,yy,6*arc(q),palette[2]);
        for(let i=0;i<4;i++){const k=(i-1.4)*.65;line(c,[[xx+Math.cos(k)*(6+q*7),yy+Math.sin(k)*(6+q*7)],[xx+Math.cos(k)*(7+q*10),yy+Math.sin(k)*(7+q*10)]],palette[1],1);}
      }break;
    }
    case 107: { // 冰霜附在实际挥拳的边缘，触及时飞出碎冰。
      const f=v(.28,.53);
      if(f>0&&f<1){
        const [x,y]=self.hand||hand;
        for(let i=-1;i<2;i++){
          const xx=x-2,yy=y+i*3;
          line(c,[[xx-3,yy+1],[xx,yy-i],[xx+1,yy-i]],i?cold[1]:cold[2],1);
        }
      }
      const u=v(.51,.79);if(u>0&&u<1)for(let j=0;j<7;j++){
        const dest=nearEdge(a.side),x=mix(hit[0]+5,dest[0]+j*.8,ease(u));
        const y=mix(hit[1]+3,dest[1]+(j-3)*2.2,ease(u))-arc(u)*(j%3)*3;
        const angle=.2+j*.11;streak(x,y,angle,3+j%3,cold[j%2+1]);
      }
      const at=nearEdge(target);spark(c,...at,4*arc(v(.48,.60)),cold[2]);break;
    }
  }
}
