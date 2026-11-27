// 320 × 144 的招式舞台。所有时间均以本次预览的总时长归一化。
const { moveActors, drawMoveEffects, drawCastCharge, skillImpactFraction, drawChainDischarge } = (() => {
  const TAU = Math.PI * 2;
  const clamp = v => Math.max(0, Math.min(1, v));
  const phase = (t, start, end) => clamp((t - start) / (end - start));
  const ease = t => t * t * (3 - 2 * t);
  const mix = (a, b, t) => a + (b - a) * t;
  const arc = t => Math.sin(Math.PI * clamp(t));
  const homes = {self:[68,103], primary:[215,93], back:[263,81], side:[242,115], ally:[34,117]};
  const colors = {
    '一般':['#575875','#c99f90','#ffebc9'], '火':['#873343','#ff6240','#ffe576'],
    '水':['#285692','#329fe9','#b5faff'], '草':['#35623e','#80c949','#edff9a'],
    '电':['#996123','#ffc42a','#fff8b1'], '冰':['#416c98','#78dff1','#efffff'],
    '飞行':['#527692','#a2e0de','#fbffdc'], '毒':['#653566','#c96be0','#ffe2fd'],
    '超能力':['#893d79','#f476af','#ffdee9'], '幽灵':['#423b70','#956cbb','#e3c3ff'],
    '格斗':['#853e42','#e87b48','#ffe0a0'], '岩石':['#6a594f','#b49c70','#fff0b3'],
    '地面':['#754e40','#c98b54','#ffe2a0'], '虫':['#5c6e37','#aec75a','#fff3a7'],
    '龙':['#55427e','#9273fa','#c8fcff'], '恶':['#413f58','#847b9a','#f1dceb'],
    '钢':['#4c6474','#a1bfd0','#f4fcff'], '妖精':['#925771','#f8a3c3','#ffede6']
  };
  const health = ['#266457','#62cc94','#e1ffb2'];
  const ids = s => s.targets?.length ? s.targets : ['primary'];
  const offensive = id => id !== 'self' && !id.startsWith('ally');
  function hitsOf(s) { return Math.min(6, Math.max(1, Number(s.hits) || 1)); }
  function beat(s, i) {
    const n = hitsOf(s);
    return n === 1 ? .52 : .40 + i * .36 / (n - 1);
  }
  const specs = {
    leaf: [[-10,4,-6,-2,1,-6,10,-5,6,1,-2,5],[-6,3,3,-2,7,-3]],
    flame:[[-10,5,-11,-3,-7,-1,-5,-10,-2,-6,3,-15,4,-6,8,-9,7,-3,11,0,8,6,1,8],[-5,4,-1,-4,0,0,4,-6,5,3,2,6]],
    water:[[-8,1,-6,-4,-1,-6,10,-4,8,2,2,6,-4,6],[-4,0,-1,-3,6,-3,3,-1]],
    needle:[[-12,4,-5,0,-7,-2,12,-5,3,0,4,2],[-3,1,9,-4,0,0]],
    star:[[-1,-10,2,-4,10,-4,5,2,7,9,0,6,-7,9,-6,2,-11,-3,-3,-4],[-2,-3,1,-6,2,-2,5,-2,1,0]],
    stone:[[-10,3,-8,-5,-2,-9,6,-7,10,-1,8,6,0,9,-7,7],[-7,-3,-2,-7,4,-6,0,-3]],
    ice:[[-6,2,1,-12,7,-7,6,3,-2,10,-7,9],[-3,4,1,-8,4,-6,0,4]],
    bone:[[-10,0,-12,-4,-9,-7,-5,-6,-4,-3,5,1,8,-2,12,-1,13,3,10,5,10,8,6,9,3,6,3,4,-5,0,-7,3,-10,3],[-8,-5,-6,-4,-5,-2,7,3,9,2,7,5]],
    heart:[[-9,-4,-7,-7,-2,-7,0,-4,3,-7,7,-7,10,-4,10,0,0,10,-9,1],[-7,-4,-5,-5,-3,-4,-6,-2]],
    note:[[-7,3,-3,1,0,2,0,-9,8,-11,8,-7,2,-5,2,6,-1,9,-6,9,-8,7],[-6,5,-2,3,0,4,-4,6]],
    eye:[[-13,0,-8,-4,0,-7,7,-5,14,0,7,5,0,7,-7,4],[-8,0,-4,-3,0,-4,-2,0,0,4,-5,2]],
    seed:[[-5,4,-6,0,-3,-4,0,-4,4,0,4,4,0,6],[-1,-3,-2,-8,-7,-10,-6,-6]],
    petal:[[-7,2,-4,-4,3,-7,8,-7,6,-1,1,4,-5,6],[-4,2,2,-3,5,-4]],
    horn:[[-12,5,-8,-1,-2,-2,11,-9,5,0,-2,5],[-7,1,-1,-1,6,-5,2,0]],
    kick:[[-10,3,-3,2,0,-8,6,-8,6,-1,4,6,1,8,-10,8],[-1,2,2,-5,4,-5,2,3]],
    fist:[[-11,4,-11,-2,-7,-3,-7,-7,-3,-7,-2,-9,2,-9,3,-7,7,-7,8,-4,11,-3,11,3,6,7,-3,7,-6,5],[-6,-3,-5,-5,-3,-5,-3,-2,0,-2,0,-6,2,-6,2,-2,5,-2,5,-4,7,-4,7,0,-4,1]],
    wing:[[-12,5,-9,-2,-4,-7,9,-12,5,-6,11,-7,6,-2,12,-3,6,3,-3,7],[-8,2,-4,-3,5,-7,-2,-1]],
    blade:[[-11,6,-7,1,-9,-2,-5,-2,-3,0,10,-10,8,-3,0,4,-3,4,-6,8],[-4,2,7,-6,1,1]],
    lightning:[[-7,-9,4,-10,0,-2,9,-4,-5,11,-1,2,-9,4],[-3,-7,1,-8,-3,0,2,-1,-4,5]],
    mud:[[-10,3,-8,-3,-4,-5,-2,-9,2,-6,4,-3,8,-3,11,3,6,6,-6,7],[-7,1,-4,-3,0,-4,-1,0]],
    shadow:[[-10,5,-12,0,-8,-6,-7,-2,-1,-10,1,-4,7,-8,6,-3,11,0,9,5,3,8,-4,7],[-4,1,-1,2,-3,4,-6,2]],
    smoke:[[-10,5,-12,-1,-8,-4,-6,-7,-2,-7,1,-10,7,-8,8,-3,12,0,11,4,5,6],[-7,-2,-3,-5,0,-4,-4,-1]],
    shell:[[-10,5,-10,0,-7,-7,-4,-6,-2,-10,2,-10,4,-7,7,-7,10,-2,10,4,2,9,-3,8],[-7,-2,-5,-4,-1,5]],
    spore:[[-10,1,-7,-5,-2,-8,4,-7,9,-2,10,2,3,3,3,8,-2,8,-2,3],[-6,-3,-2,-6,2,-5,-2,-2]],
    earth:[[-10,7,-7,0,-4,-1,-1,-12,2,-7,4,-2,7,-4,10,7],[-4,5,-1,-7,1,-3,-1,4]]
  };
  const aliases = {tentacle:'tongue',thorn:'needle',fang:'bite',foot:'kick',sludge:'mud',poison:'mud',venom:'mud',powder:'spore',light:'star',snow:'ice',rock:'stone',sound:'note',metal:'blade',fire:'flame',electric:'lightning'};
  // 整数扫描线填充和阶梯线保持斜边清晰，不依赖浏览器的抗锯齿。
  function poly(c,pts,color) {
    const ys = pts.map(p=>p[1]);
    c.fillStyle=color;
    for(let y=Math.ceil(Math.min(...ys)); y<=Math.max(...ys); y++) {
      const xs=[];
      for(let i=0,j=pts.length-1;i<pts.length;j=i++) {
        const a=pts[j], b=pts[i];
        if((a[1]>y)!==(b[1]>y)) xs.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]));
      }
      xs.sort((a,b)=>a-b);
      for(let i=1;i<xs.length;i+=2)c.fillRect(Math.round(xs[i-1]),y,Math.max(1,Math.round(xs[i])-Math.round(xs[i-1])),1);
    }
  }
  function line(c,pts,col,w=1) {
    c.fillStyle=col;
    for(let i=1;i<pts.length;i++){
      const [x,y]=pts[i-1], [xx,yy]=pts[i], n=Math.max(1,Math.ceil(Math.max(Math.abs(xx-x),Math.abs(yy-y))));
      for(let j=0;j<=n;j++)c.fillRect(Math.round(mix(x,xx,j/n)-w/2),Math.round(mix(y,yy,j/n)-w/2),w,w);
    }
  }
  function oval(c,x,y,rx,ry,col,w=1,start=0,end=TAU){
    const pts=[];for(let i=0;i<=28;i++){const a=mix(start,end,i/28);pts.push([x+rx*Math.cos(a),y+ry*Math.sin(a)]);}
    line(c,pts,col,w);
  }
  function spark(c,x,y,r,col) {
    if(r<1)return;
    poly(c,[[x,y-r],[x+r*.27,y-r*.24],[x+r,y],[x+r*.24,y+r*.24],[x,y+r],[x-r*.24,y+r*.24],[x-r,y],[x-r*.24,y-r*.24]],col);
  }
  function glyph(c,m,x,y,size,rot,p) {
    m=aliases[m]||m;
    const cs=Math.cos(rot)*size,sn=Math.sin(rot)*size;
    function path(raw,scale=1){
      const pts=[];for(let i=0;i<raw.length;i+=2)pts.push([x+scale*(cs*raw[i]-sn*raw[i+1]),y+scale*(sn*raw[i]+cs*raw[i+1])]);return pts;
    }
    if(m==='bubble'||m==='psychic'){
      oval(c,x,y,8*size,8*size,p[0],3);oval(c,x,y,8*size,8*size,p[1],1);
      if(m==='bubble'){line(c,path([-5,-2,-4,-4,-1,-5]),p[2],2);spark(c,x+5*size,y+4*size,2*size,p[2]);}
      else {const pts=[];for(let i=0;i<22;i++){const a=i/3+rot;pts.push([x+Math.cos(a)*i*.30*size,y+Math.sin(a)*i*.30*size]);}line(c,pts,p[2],2);}
      return;
    }
    if(m==='bite'){
      for(const dir of [-1,1])for(const k of [-1,0,1]){
        const raw=[k*6-3,dir*7,k*6+3,dir*7,k*6,dir*1];poly(c,path(raw),p[0]);poly(c,path(raw,.76),p[2]);
      }return;
    }
    if(m==='claw'||m==='wind'||m==='vine'||m==='tongue'||m==='web'){
      if(m==='web'){
        for(let i=0;i<6;i++){const a=i*TAU/6+rot;line(c,[[x,y],[x+Math.cos(a)*13*size,y+Math.sin(a)*13*size]],p[1]);}
        for(let j=1;j<4;j++){const pts=[];for(let i=0;i<=6;i++){const a=i*TAU/6+rot;pts.push([x+Math.cos(a)*4*j*size,y+Math.sin(a)*4*j*size]);}line(c,pts,p[2]);}
      }else for(let i=0;i<(m==='claw'?3:2);i++){
        const o=(i-1)*5,raw=[-9,o+7,-4,o+3,4,o-1,11,o-8,7,o+1,0,o+5];
        poly(c,path(raw,1.08),p[0]);poly(c,path(raw,.9),i%2?p[1]:p[2]);
      }return;
    }
    const spec=specs[m]||specs.star;
    poly(c,path(spec[0],1.12),p[0]);poly(c,path(spec[0],.89),p[1]);poly(c,path(spec[1],.89),p[2]);
  }
  function ribbon(c,from,to,p,width,wave=0,freq=2,time=0) {
    const pts=[];for(let i=0;i<=18;i++){
      const u=i/18;pts.push([mix(from[0],to[0],u),mix(from[1],to[1],u)+Math.sin(u*freq*TAU+time)*Math.sin(u*Math.PI)*wave]);
    }
    line(c,pts,p[0],width+2);line(c,pts,p[1],width);line(c,pts,p[2],Math.max(1,Math.round(width*.35)));
  }
  function bolt(c,a,b,p,t,amp=8){
    const pts=[];for(let i=0;i<=9;i++){
      const u=i/9;pts.push([mix(a[0],b[0],u)+Math.sin(i*31+Math.floor(t*16))*amp*Math.sin(u*Math.PI),mix(a[1],b[1],u)+(i%2?1:-1)*amp*Math.sin(u*Math.PI)]);
    }
    line(c,pts,p[0],5);line(c,pts,p[1],3);line(c,pts,p[2]);
    const tip=pts[5];line(c,[tip,[tip[0]+10,tip[1]-6],[tip[0]+18,tip[1]-3]],p[1],2);
  }
  function discharge(c,t,hit,from,to,j,layer,caster){
    const main=j===0, start=hit-(main?.095:.06), end=hit+(main?.20:.14);
    if(t<= (main?.055:start-.018) || t>=end)return;
    const build=phase(t,.055,.335), strike=phase(t,start,hit);
    const cooling=phase(t,hit,end), power=1-ease(cooling);
    const [dx,dy]=[to[0]-from[0],to[1]-from[1]];
    const length=Math.max(1,Math.hypot(dx,dy)), nx=-dy/length, ny=dx/length;
    const point=(distance,lift)=>[from[0]+dx*distance+nx*lift,from[1]+dy*distance+ny*lift];

    if(layer==='back'){
      // 短程光照逐层落到草地上，随蓄力、击穿和余电连续过渡。
      const charge=main?ease(build)*(1-ease(phase(t,.335,.46))):0;
      const pool=(x,y,width,depth,strength)=>{
        if(strength<.015)return;
        for(let band=0;band<3;band++){
          const r=width*(1-band*.24),h=depth*(1-band*.23);
          c.fillStyle=['rgba(230,144,59,','rgba(255,183,69,','rgba(255,232,151,'][band]+(strength*(.07+band*.034))+')';
          for(let row=-Math.floor(h);row<=h;row+=2){
            const w=r*Math.sqrt(Math.max(0,1-(row/h)**2));
            c.fillRect(Math.round(x-w),Math.round(y+row),Math.ceil(w*2),2);
          }
        }
      };
      if(main){
        pool(caster.x,caster.y,27,6,charge);
        if(strike>0){
          const f=ease(strike);
          pool(mix(from[0],to[0],f),mix(caster.y,to[1]+12,f),35,8,strike*power);
          pool(mix(from[0],to[0],.50),mix(caster.y,to[1]+12,.50),70,5,.7*strike*power);
        }
      }else pool(to[0],to[1]+10,20,5,strike*power);
      return;
    }
    const amber='#e9a03c',gold='#ffdc57',white='#fffbd2',blue='#a8e9f9';
    if(main && t<.405){
      const charge=ease(build)*(1-ease(phase(t,.335,.405)));
      const [left,top,,bottom]=caster.bounds||[caster.x-13,caster.y-24,caster.x+10,caster.y];
      // 从尾梢和耳根拢至脸颊，雷丘原生 Shock 姿势仍露出四肢和脸。
      const tail=[left+2,bottom-4], ear=[from[0]-5,top+2];
      for(const [i,at] of [tail,ear].entries()){
        const k=phase(t,.08+i*.05,.33);
        if(!k||charge<.07)continue;
        const extent=(1-k)*12+3;
        const branch=[[at[0]-extent,at[1]-(i?4:6)],[at[0]-3,at[1]-2],[at[0]-6,at[1]+1],at];
        line(c,branch,i?blue:gold,1);
        if(k>.48)spark(c,...at,(i?2.4:3.2)*charge,white);
      }
      for(let i=0;i<8;i++){
        const u=phase(t,.065+i*.014,.29+i*.008);
        if(!u||u>=1)continue;
        const theta=2.1+i*.68,r=22*(1-ease(u))+5;
        const ax=from[0]+Math.cos(theta)*r, ay=from[1]+Math.sin(theta)*r*.74;
        line(c,[[ax-Math.cos(theta)*3,ay-Math.sin(theta)*2],[ax,ay]],i%3?gold:blue);
      }
      spark(c,from[0]+1,from[1],charge*4.2,white);
    }
    if(t<start)return;
    // 用不对称折返、叉口和逐段锥尖塑造电流；两次跳电沿各自敌人的方向转折。
    const bends=main?
      [[0,0],[.12,-4],[.20,4],[.31,-17],[.28,-3],[.43,-9],[.49,7],[.65,-15],[.60,-2],[.76,-6],[.81,4],[.91,-2],[1,0]]:
      j===1?[[0,0],[.23,-1],[.37,-7],[.39,-2],[.61,-5],[.73,2],[1,0]]:
      [[0,0],[.15,3],[.32,1],[.37,6],[.63,-2],[.75,1],[1,0]];
    const wire=bends.map(([along,lift])=>point(along,lift));
    const head=ease(strike)*(wire.length-1),tail=ease(phase(t,hit+.028,hit+(main?.135:.09)))*(wire.length-1);
    if(head>tail){
      const strip=(a,b,width,color)=>{
        const vx=b[0]-a[0],vy=b[1]-a[1],len=Math.hypot(vx,vy);
        if(len<.5)return;
        const x=-vy/len*width,y=vx/len*width;
        poly(c,[[a[0]+x,a[1]+y],[b[0]+x*.44,b[1]+y*.44],[b[0]-x*.44,b[1]-y*.44],[a[0]-x,a[1]-y]],color);
      };
      if(main){
        // 大电弧的蓝紫电晕从金白主干两侧剥离，再绕回同一端点。
        for(const [begin,finish,side] of [[1,6,1],[5,11,-1]]){
          const edge=[];
          for(let i=begin;i<=finish;i++){
            if(i<tail || i>head)continue;
            const v=(i-begin)/(finish-begin),p=wire[i];
            const flutter=1.5*Math.sin((t-start)*52+i);
            const r=(side===1?11:7)*side*arc(v);
            edge.push([p[0]+r*.23,p[1]+r+flutter*arc(v)]);
          }
          if(edge.length>1){
            line(c,edge,'#71568d',3);line(c,edge,side===1?'#d8bbf3':'#b5eafd',1);
          }
        }
      }
      const route=[];
      for(let i=Math.floor(tail);i<Math.ceil(head);i++){
        const a=wire[i],b=wire[i+1],lo=Math.max(0,tail-i),hi=Math.min(1,head-i);
        const p=[mix(a[0],b[0],lo),mix(a[1],b[1],lo)],q=[mix(a[0],b[0],hi),mix(a[1],b[1],hi)];
        if(!route.length)route.push(p);route.push(q);
        strip(p,q,(main?6.4:2.2)*power*(i%3===1?.65:1),main?'#c7803d':'#8c7793');
      }
      line(c,route,main?gold:'#f9da75',main?3:2);
      line(c,route,white,1);
      if(main){
        for(const [k,side,reach] of [[2,-1,14],[4,-1,33],[6,1,25],[8,-1,19],[10,1,13]]){
          if(head<k||tail>k+1)continue;
          const b=wire[k],u=Math.min(1,head-k);
          const ex=b[0]+(k===4?21:11)*u,ey=b[1]+reach*side*u;
          const fork=[b,[b[0]+9*u,b[1]+side*6*u],[b[0]+5*u,b[1]+side*7*u],[ex,ey]];
          line(c,fork,k%4?gold:blue);
          if(k===4&&u>.65)line(c,[fork[1],[ex+2,ey+10],[ex+7,ey+7]],blue);
        }
      }
    }
    if(t<hit)return;
    const r=main?27:14,spread=ease(cooling);
    for(let i=0;i<(main?12:7);i++){
      const k=(i*.618+j*.157)*TAU,travel=r*(.33+.68*spread)*(i%4===0?1.20:.83);
      const x=to[0]+Math.cos(k)*travel,y=to[1]+Math.sin(k)*travel*.8;
      const w=(i%3===0?8:4)*power;
      if(w<.6)continue;
      line(c,[[x-Math.cos(k)*w,y-Math.sin(k)*w],[x,y]],i%4===0?blue:i%2?gold:white,i%3===0&&main?2:1);
    }
    if(main && cooling<.82){
      // 主首击有较宽的分叉电冠。身体前缘留给一瞬白核，其余爆发绕开面部。
      for(const [i,angle] of [-2.62,-1.94,-1.15,-.27,.67,1.62,2.55].entries()){
        const ux=Math.cos(angle),uy=Math.sin(angle),outer=(i%2?25:32)*ease(Math.min(1,cooling*4.1));
        const inner=4+20*ease(cooling/.82);
        if(outer<inner+1)continue;
        const start=[to[0]+ux*inner,to[1]+uy*inner*.86],dx=ux*(outer-inner),dy=uy*(outer-inner)*.86;
        const pts=[start,[start[0]+dx*.48-uy*3,start[1]+dy*.48+ux*3],[start[0]+dx*.44+uy,start[1]+dy*.44-ux],[start[0]+dx,start[1]+dy]];
        line(c,pts,i%3===0?'#9078bb':'#d99642',2);
        line(c,pts,i%3===0?blue:gold,1);
      }
    }
    if(cooling<.44){
      // 短促白核位于电流接触面；余辉留给皮毛边缘和周围空气。
      const r=(main?8:4)*(1-cooling/.44);
      spark(c,to[0]-3,to[1],r,gold);spark(c,to[0]-3,to[1],r*.60,white);
    }
  }
  function magneticWave(c,t,hit,from,to,idx){
    const palette=['#466d92','#66d0ee','#e3fcff'];
    const start=hit-.16;
    const charge=phase(t,start-.055,start+.045);
    if(charge>0&&charge<1){
      for(const sign of [-1,1]){
        const x=from[0]+sign*6,y=from[1]+sign*4;
        line(c,[[x-3,y-2],[x+1,y-2],[x+3,y],[x+1,y+2],[x-3,y+2]],sign<0?'#de805e':'#609acb',2);
      }
    }
    for(let i=0;i<3;i++){
      const f=phase(t,start+i*.015,hit+i*.008);
      if(f<=0||f>=1)continue;
      const x=mix(from[0],to[0],f),y=mix(from[1],to[1],f),r=3+5*arc(f);
      const dx=to[0]-from[0],dy=to[1]-from[1],length=Math.max(1,Math.hypot(dx,dy));
      const ux=dx/length,uy=dy/length,pts=[];
      for(let n=0;n<=12;n++){const k=mix(-1.30,1.30,n/12),along=Math.cos(k)*r*.65,across=Math.sin(k)*r;pts.push([x+ux*along-uy*across,y+uy*along+ux*across]);}
      line(c,pts,palette[0],3);line(c,pts,palette[i%2+1],1);
    }
    const lock=phase(t,hit,hit+.14);
    if(lock>0&&lock<1){
      for(let j=0;j<3;j++){const k=t*8+j*TAU/3;oval(c,...to,13,9,palette[1+j%2],2,k,k+1.33);}
      if(idx===2)spark(c,to[0]+8,to[1]-6,3*arc(lock),'#fff28e');
    }
  }
  function pursuitThunder(c,t,hit,caster,target,previous,follow){
    const violet='#493353',copper='#b47139',gold='#ffd541',white='#ffffd9',blue='#b5eeff';
    const to=[target.bounds[0]+1,target.body[1]+1];
    const from=follow?[previous.bounds[2]-1,previous.body[1]+2]:caster.emit;
    function sliver(x,y,dx,dy,width,metal,light){
      const length=Math.max(1,Math.hypot(dx,dy)),nx=-dy/length,ny=dx/length;
      const shoulder=[x+dx*.28+nx*width,y+dy*.28+ny*width],tip=[x+dx,y+dy];
      poly(c,[[x,y],shoulder,tip,[x+dx*.35-nx*width*.65,y+dy*.35-ny*width*.65]],metal);
      line(c,[[x+dx*.2,y+dy*.2],shoulder,tip],light);
    }
    if(!follow){
      // 电鬃从背脊一根根竖起，朝外充电；发射后仍能看清本体。
      const charge=ease(phase(t,.065,.345))*(1-ease(phase(t,.35,.43)));
      if(charge>0){
        const [l,top,r]=caster.bounds,bx=(l+r)/2-3,by=top+8;
        for(let n=0;n<8;n++){
          const angle=3.23+n*.278,u=(n+.5)/8;
          const root=[bx+Math.cos(angle)*11,by+Math.sin(angle)*9];
          const size=(8+9*Math.sin(u*Math.PI)+(n%2)*3)*charge;
          sliver(...root,Math.cos(angle)*size,Math.sin(angle)*size,1.6*charge,copper,n%2?gold:white);
          if(charge>.5&&n%2){
            const k=(t*4+n*.197)%1,rr=size+3+6*k;
            c.fillStyle=gold;c.fillRect(Math.round(root[0]+Math.cos(angle)*rr),Math.round(root[1]+Math.sin(angle)*rr),2,1);
          }
        }
      }
    }
    const start=follow?hit-.137:hit-.135,trailEnd=hit+(follow?.045:.058);
    if(t>start&&t<trailEnd){
      const lead=ease(phase(t,start,hit)),tail=ease(phase(t,start+(follow?.055:.06),trailEnd));
      // 主击是一束由三股电丝并拢的长针。追雷沿高弧绕到近邻，只保留一股余电。
      const count=follow?9:15;
      function strand(q,lane){
        const section=Math.min(count-1,Math.floor(q*count)),f=q*count-section;
        function knot(i){
          const u=i/count,env=Math.sin(u*Math.PI);
          const kink=(i%4===1?-1:i%4===2?.78:i%4===3?-.34:0)*(follow?5:7);
          if(!follow){
            // 电束从鬃毛扬起，在目标上方扭成针尖，再沿陡直轨道扎向锁定点。
            const crown=[to[0]-15,to[1]-50];
            if(u<=.6){
              const f=u/.6,open=Math.sin(f*Math.PI);
              return [mix(from[0],crown[0],f),mix(from[1],crown[1],f)+open*(lane*9+kink*.42-7)];
            }
            const f=(u-.6)/.4,open=Math.sin(f*Math.PI);
            return [mix(crown[0],to[0],f)+open*(lane*7+kink*.55),mix(crown[1],to[1],f)];
          }
          return [mix(from[0],to[0],u)+env*(i%3-1)*2,
            mix(from[1],to[1],u)+env*(kink-27)];
        }
        const a=knot(section),b=knot(section+1);
        return [mix(a[0],b[0],f),mix(a[1],b[1],f)];
      }
      for(const lane of follow?[0]:[-1,1,0]){
        const points=[strand(tail,lane)];
        for(let n=Math.floor(tail*count)+1;n<lead*count;n++)points.push(strand(n/count,lane));
        points.push(strand(lead,lane));
        const main=!lane;
        line(c,points,violet,main&&!follow?6:3);
        line(c,points,main?gold:copper,main&&!follow?4:2);
        line(c,points,lane<0?blue:white,1);
        if(main){
          for(let n=2;n<count;n+=3){
            const q=n/count;if(q<=tail||q>=lead)continue;
            const pt=strand(q,0),sign=n%2?1:-1;
            sliver(...pt,follow?-5:-13,sign*(follow?5:11),2,copper,gold);
          }
          const tip=points.at(-1);
          if(lead<1&&lead>tail+.025){
            // 沿前端的切线形成带倒钩的针锋，第一次冲击的轮廓比追雷更宽。
            const back=strand(Math.max(tail,lead-(follow?.12:.085)),lane);
            const dx=tip[0]-back[0],dy=tip[1]-back[1],len=Math.max(1,Math.hypot(dx,dy));
            const nx=-dy/len,ny=dx/len,w=follow?2:5;
            const left=[back[0]+nx*w,back[1]+ny*w],right=[back[0]-nx*w,back[1]-ny*w];
            const notch=[mix(back[0],tip[0],.42),mix(back[1],tip[1],.42)];
            poly(c,[tip,left,notch,right],gold);line(c,[left,tip,right],white);
          }
          spark(c,...tip,follow?3:5,white);
        }
      }
    }
    const decay=phase(t,hit,hit+(follow?.15:.19));
    if(t>=hit&&decay<1){
      // 触点留在迎击一侧，尖芒只朝空地和地表展开。
      const amount=follow?6:10,spread=ease(phase(decay,0,.42)),fade=1-ease(phase(decay,.32,1));
      for(let i=0;i<amount;i++){
        const angle=Math.PI*.48+i/(amount-1)*Math.PI*1.01;
        const dx=Math.cos(angle),dy=Math.sin(angle),r=(follow?10:22)*(i%2?.75:1.15);
        const off=3+spread*r;
        sliver(to[0]+dx*off,to[1]+dy*off,dx*(r*.70+2)*fade,dy*(r*.70+2)*fade,1.5*fade,
          i%2?copper:violet,i%2?gold:blue);
      }
      spark(c,...to,(follow?6:10)*(1-decay),white);
    }
  }
  // 闪电鸟先把电送入云底。主雷形成贯地通道，雨区内另两条通道随后落地。
  function stormThunder(c,t,hit,primary,to,idx,source){
    const gather=ease(phase(t,.07,.36)),release=1-ease(phase(t,.64,.90));
    if(idx===0 && gather*release>.01){
      const fan=gather*release, cx=primary[0]-3, cy=20;
      // 横向扩张的砧状雷云，上沿背光，底部电荷沿云层移动。
      const cloud=[[-77,0],[-66,-3],[-61,-8],[-44,-8],[-40,-13],[-27,-13],[-22,-17],
        [-6,-17],[-1,-14],[14,-14],[20,-10],[43,-10],[51,-5],[67,-4],[77,-1],
        [61,3],[36,4],[25,8],[-4,9],[-14,6],[-47,6],[-54,3]];
      const outline=cloud.map(([x,y])=>[cx+x*fan,cy+y*fan]);
      c.save();c.globalAlpha=.91*release;
      poly(c,outline,'#354a6c');
      line(c,outline.slice(1,15),'#9aa9ca',2);
      for(let j=0;j<4;j++){
        const k=(t*1.2+j*.29)%1, x=cx+(-62+k*116)*fan;
        line(c,[[x-12*fan,cy+1],[x-1,cy+1],[x+2,cy-1],[x+9*fan,cy-1]],'#677da7',2);
      }
      c.restore();
      if(t<.46){
        const q=phase(t,.13,.43), start=source;
        const path=[start,[89,58],[96,61],[107,41],[119,45],[143,23],[cx-26,20],[cx,25]];
        const n=Math.min(path.length,Math.floor(1+q*path.length));
        if(n>1){line(c,path.slice(0,n),'#ce9d42',3);line(c,path.slice(0,n),'#fff6b0',1);}
      }
      for(let j=0;j<22;j++){
        const f=(t*1.6+j*.387)%1, x=cx+((j*47)%143-68)*fan-8*f;
        const y=cy+6+f*(47+j%3*7);
        line(c,[[x+2,y-4],[x,y]],j%4?'#7fbbd2':'#c5eaff',1);
      }
    }
    const startX=to[0]+(idx===1?-12:idx===2?16:2);
    const route=[[startX,24],[startX-7,35],[startX+3,34],[to[0]-10,55],
      [to[0]+2,51],[to[0]-4,to[1]-8],to];
    const leader=phase(t,hit-.115,hit);
    if(leader>0 && t<hit){
      line(c,route.slice(0,Math.min(7,1+Math.ceil(leader*6))),'#c9b7fd',1);
    }
    const age=t-hit;
    if(age>=0&&age<.115){
      const decay=1-age/.115,w=(idx===0?7:4)*decay;
      line(c,route,'#a45e49',Math.max(2,Math.round(w+2)));
      line(c,route,'#ffe766',Math.max(1,Math.round(w)));
      if(decay>.30)line(c,route,'#ffffed',idx===0?2:1);
      const fork=route[3],sign=idx===2?1:-1;
      line(c,[fork,[fork[0]+sign*10, fork[1]+4],[fork[0]+sign*9,fork[1]+8],
        [fork[0]+sign*21,fork[1]+12]],'#ffe98a',1);
      spark(c,...to,(idx===0?13:8)*decay,'#fffaaf');
    }
    const after=phase(t,hit+.035,hit+.27);
    if(after>0 && after<1){
      const radius=(idx===0?24:12)*Math.sqrt(after);
      for(let k=0;k<5;k++){
        const angle=k*TAU/5,dx=Math.cos(angle)*radius,dy=Math.sin(angle)*radius*.40;
        const x=to[0],y=to[1]+8;
        line(c,[[x+dx*.34,y+dy*.34],[x+dx*.63+2,y+dy*.63-1],[x+dx,y+dy]],
          after<.5?'#ffe78b':'#a77d58',1);
      }
    }
  }
  function debris(c,x,y,u,p,spread=26,n=9,up=false){
    if(u<=0||u>=1)return;
    for(let i=0;i<n;i++){
      const a=up?Math.PI*(1.08+.82*i/Math.max(1,n-1)):i*TAU/n+.2;
      const d=(.4+((i*7)%11)/14)*spread*(1-(1-u)**2);
      const xx=x+Math.cos(a)*d,yy=y+Math.sin(a)*d+u*u*(up?12:5);
      const w=Math.max(1,Math.round((1-u)*(i%3+2)));
      c.fillStyle=p[i%3];c.fillRect(Math.round(xx),Math.round(yy),w+1,w);
    }
  }
  function burst(c,x,y,u,p,size=20){
    if(u<=0||u>=1)return;
    if(u<.43){
      const s=size*Math.sin(Math.PI*Math.min(1,u/.54));
      const pts=[];for(let i=0;i<16;i++){const a=i*Math.PI/8+.13,r=s*(i%2?.28:(i%4?.68:1));pts.push([x+Math.cos(a)*r,y+Math.sin(a)*r]);}
      poly(c,pts,p[0]);spark(c,x,y,s*.91,p[1]);spark(c,x,y,s*.57,p[2]);
    }
    debris(c,x,y,u,p,size*1.7);
  }
  homes.ally2=[98,123];
  function impact(s,id,i){
    const j=s.liveChain?0:Math.max(0,ids(s).indexOf(id));
    if(s.slot==='skill'){
      switch(s.id){
        case 6: return {primary:.357,side:.386,back:.422}[id];
        case 3: return .55; // 蓄满时整条光路同时亮起。
        case 26: return [.44,.57,.70][j];
        case 82: return [.44,.62,.80][j];
        case 87: return .47;
        case 135: return j===0?.48:.73;
        case 145: return j===0?.50:.59;
        case 148: return j===0?.53:.63;
      }
    }
    if(s.kind==='boomerang')return (i===0?.42:.73)+(i===0?1:-1)*j*.08;
    if(s.pattern==='seed-hop')return j===0?.40:.79;
    if(s.pattern==='double-sacrifice')return j===0?.48:.68;
    if(s.pattern==='follow-slash'&&id==='primary')return .78;
    if(s.pattern==='chase'&&ids(s).length>1)return beat(s,i);
    if(s.kind==='guard'&&s.pattern==='counter')return .74+j*.025;
    const delay=s.shape==='chain'?.105:s.shape==='line'?.052:0;
    return beat(s,i)+j*delay;
  }
  function involved(s,id,i){
    return s.pattern!=='chase'||ids(s).length===1||ids(s)[i%ids(s).length]===id;
  }
  // 亮部图案嵌在同一颗球里，侧光按飞行方向留出暗边。
  const pelletFaces = {
    火: ['  +',' ++','+**','++ '],
    水: [' **','*  ','   ','  +'],
    草: ['  +',' ++','+*+',' + '],
    电: [' ++',' * ',' **','+  '],
    冰: [' * ','+*+',' * ',' + '],
    岩石: [' ++','* +',' + ','+  '],
    幽灵: [' ++','*  ','* +',' ++'],
    超能力: [' ++','*  ','* +',' ++']
  };
  const basicProjectiles={
    飞叶快刀:'leaf',魔法叶:'leaf',高速星星:'star',冰砾:'ice',毒针:'needle',
    落石:'stone',岩石封锁:'stone',掷泥:'mud',污泥攻击:'mud',烈焰溅射:'flame',
    起风:'wind',空气利刃:'blade',空气之刃:'blade',念力:'psychic',电击:'lightning',
    水枪:'water',水之波动:'bubble',暗影球:'shadow'
  };
  function drawPellet(c,entry,t,actors,timing) {
    if(t<timing.release || t>=timing.contact)return;
    const u=phase(t,timing.release,timing.contact);
    const self=actors.self, target=actors.primary;
    const start=self.release || self.emit || [self.x+8,self.y-10];
    const end=target.contactEdge || target.body || [target.x-5,target.y-10];
    // The five-pixel leading radius meets the target surface at the hurt cue.
    const scale=actors.projectileScale||1;
    const x=Math.round(mix(start[0],end[0]-Math.round(5*scale),u));
    const y=Math.round(mix(start[1],end[1],u));
    const {name,type}=entry;
    const palette=colors[type]||colors['一般'];
    const projectile=basicProjectiles[name];
    const direction=Math.atan2(end[1]-start[1],end[0]-start[0]);
    if(projectile){
      const spin=['leaf','star','stone'].includes(projectile)?u*Math.PI:0;
      glyph(c,projectile,x,y,.52*scale,direction+spin,palette);
      return;
    }
    if(name==='幻象光线'){
      const dx=Math.cos(direction)*scale,dy=Math.sin(direction)*scale;
      line(c,[[x-15*dx,y-15*dy],[x+4*dx,y+4*dy]],palette[0],3);
      for(const [index,color] of ['#71e7ed','#ff9bd1','#fff3a4'].entries()){
        const offset=(index-1)*scale;
        line(c,[[x-13*dx-dy*offset,y-13*dy+dx*offset],[x+4*dx-dy*offset,y+4*dy+dx*offset]],color);
      }
      return;
    }
    // Snap both edges of each scanline to keep enlarged pellets on the pixel grid.
    function rect(left,top,width,height){
      const x0=Math.round(left*scale),x1=Math.round((left+width)*scale);
      const y0=Math.round(top*scale),y1=Math.round((top+height)*scale);
      c.fillRect(x+x0,y+y0,x1-x0,y1-y0);
    }
    const [rim,body,light]=palette;
    // 手绘扫描线：薄暗边、下缘暗面、偏心亮斑；刚脱手时横向拉长两像素。
    const widths=[2,4,5,5,5,5,4,3,2];
    for(let row=0;row<widths.length;row++){
      const half=widths[row], stretch=u<.16 && row>=2 && row<=5 ? 2 : 0;
      c.fillStyle=rim;
      rect(-half-stretch,row-4,half*2+1+stretch,1);
      if(row>0 && row<7){
        c.fillStyle=body;
        rect(-half+1-stretch,row-4,half*2-1+stretch,1);
      }
    }
    const face=pelletFaces[type]||[' **','*  ','+  ','  +'];
    face.forEach((line,row)=>{
      for(let col=0;col<line.length;col++){
        if(line[col]===' ')continue;
        c.fillStyle=line[col]==='*' ? '#fff9e5' : light;
        rect(col-2,row-2,1,1);
      }
    });
  }
  // Time of actual damage in the preview. Absorption, copied attacks, throws and
  // delayed secondary hits can have different recipients from the skill itself.
  const damageCues={
    2:{primary:[.43,.50,.57],side:[.89]}, 5:{primary:[.46]},
    8:{self:[.55]}, 9:{primary:[.44],side:[.52],back:[.52]},
    11:{self:[.45]}, 14:{self:[.45]}, 18:{back:[.52],side:[.52]}, 20:{primary:[.47]},
    22:{primary:[.54],side:[.62],back:[.62]}, 36:{ally:[.82]},
    42:{back:[.46]}, 59:{primary:[.44],back:[.535],self:[.69]},
    62:{primary:[.67],side:[.69],self:[.69]}, 67:{primary:[.68]},
    85:{primary:[.44],back:[.535]}, 95:{self:[.31,.48],primary:[.74],back:[.765]},
    101:{primary:[.46],side:[.46],back:[.46]}, 115:{primary:[.46],side:[.65]},
    123:{primary:[.77,.835]}, 125:{primary:[.50],side:[.665]}, 127:{primary:[.62],back:[.64]},
    128:{primary:[.39],back:[.495],self:[.66]}, 130:{primary:[.36],back:[.465]},
    134:{self:[.55]}, 142:{back:[.52]}, 151:{primary:[.60],back:[.64]}
  };
  function markDamage(s,e,t,actors){
    const cues=damageCues[s.id];
    if(cues){
      for(const [key,times] of Object.entries(cues)){
        for(const at of times)if(t>=at)actors[key].damageAt=at;
      }
    }else if(e.category!=='变化'){
      for(const key of ids(s).filter(offensive)){
        for(let i=0;i<hitsOf(s);i++){
          const at=impact(s,key,i);
          if(involved(s,key,i) && t>=at)actors[key].damageAt=at;
        }
      }
    }
  }
  function moveActors(s,e,t) {
    const actors={}, targets=ids(s), pattern=s.pattern||'', destName=targets.find(offensive)||'primary';
    for(const [id,[x,y]] of Object.entries(homes))
      actors[id]={x,y,visible:id==='self'||targets.includes(id),scale:1};
    if(s.slot==='basic')return kantoBasicPose(s,t,actors);
    if(pattern==='transform'||pattern==='sleep'||pattern==='echo'||s.kind==='guard'&&['repel','counter','intercept','roll'].includes(pattern))actors.primary.visible=true;
    if(pattern==='teleport'||s.id===40)actors.ally.visible=true;
    if(s.id===36)actors.primary.visible=true;
    if(pattern==='twin-beam'||pattern==='echo'){
      // 示例阵型：首敌在两条直线的交点，另两敌分别站在延长线上。
      Object.assign(actors.primary,{x:153,y:90});
      Object.assign(actors.side,{x:240,y:98});
      Object.assign(actors.back,{x:272,y:79});
    }
    const caster=actors.self, dest=actors[destName], home=homes.self;
    if(s.shape==='ring'&&!pattern.includes('sacrifice')){
      targets.filter(offensive).forEach((id,j)=>{actors[id].x=[118,101,135][j];actors[id].y=[93,120,77][j];});
    }
    if(pattern==='trap'){
      actors.primary.x=178-42*ease(phase(t,.19,.48));
      if(t>.19 && t<.48)actors.primary.walkDistance=178-actors.primary.x;
    }
    const close = s.kind==='melee'||s.kind==='throw'||(s.kind==='bind'&&s.motif==='shell');
    let destX=dest.x-23, destY=dest.y+4;
    if(pattern.includes('sacrifice')){
      // 在爆心附近开场，膨胀与爆炸发生在同一落脚点。
      caster.x=160;
      actors.primary.x=198;actors.side.x=174;actors.back.x=219;actors.back.y=68;
    }else if(pattern==='flyby'||s.kind==='dash'||pattern==='swoop'){
      let last=targets.filter(offensive).at(-1)||destName;
      const cross=s.shape==='line'||pattern==='flyby'||pattern==='flank';
      if(cross){destX=actors[last].x+23;destY=actors[last].y+4;}
      if(pattern==='chase'){
        const i=Math.min(hitsOf(s)-1,Math.max(0,Math.ceil((t-.40)/(.36/Math.max(1,hitsOf(s)-1)))));
        const a=actors[targets[i%targets.length]];
        const prev=i?actors[targets[(i-1)%targets.length]]:null;
        const blend=ease(phase(t,beat(s,i)-.13,beat(s,i)));
        destX=mix(prev?prev.x-24:home[0],a.x-24,blend);destY=mix(prev?prev.y:home[1],a.y,blend);
      }
      const arrive=pattern==='chase'?1:ease(phase(t,.19,beat(s,0)));
      caster.x=mix(home[0],destX,arrive);caster.y=mix(home[1],destY,arrive);
      if(pattern==='flyby'||pattern==='swoop')caster.y-=14*arc(phase(t,.18,.79));
      if(s.kind==='dash' && t>.19 && t<beat(s,0)-.085)caster.walkDistance=caster.x-home[0];
    } else if(close||s.kind==='dive'){
      const airborne=s.kind==='dive', contact=beat(s,0);
      const startX=airborne ? home[0] : destX-48;
      const startAt=airborne ? .20 : .005, arriveAt=airborne ? contact-.02 : .16;
      const travel=ease(phase(t,startAt,arriveAt));
      caster.x=mix(startX,destX,travel);caster.y=mix(home[1],destY,travel);
      if(!airborne && t>startAt && t<arriveAt)caster.walkDistance=caster.x-startX;
      if(s.kind==='dive'){
        if(pattern.startsWith('burrow'))caster.visible=t<.24||t>.45;
        else {caster.groundY=caster.y;caster.y-=70*arc(phase(t,.13,.52));}
      }
    }
    if(s.id===145){
      caster.groundY=home[1];
      caster.y-=30*arc(phase(t,.08,.88));
    }
    if(s.id===30)caster.x+=13*ease(phase(t,.54,.65));
    if(s.kind==='cone'&&s.id===6){
      const f=ease(phase(t,.16,.32))*(1-ease(phase(t,.71,.94)));
      caster.x+=44*f;caster.y-=13*f;
    }
    if(pattern==='hop')caster.y-=33*arc(phase(t,.20,.78));
    if(pattern==='teleport'){caster.visible=t<.65||t>.72;caster.x-=48*ease(phase(t,.65,.72));}
    if(pattern==='follow-slash'){
      const steps=40*ease(phase(t,.53,.68));
      caster.x=140+steps+28*ease(phase(t,.70,.76));
      if(t>.53 && t<.68)caster.walkDistance=steps;
    }
    if(pattern==='roll'&&s.kind==='guard')caster.x+=59*ease(phase(t,.34,.63));
    if(pattern==='puddle'||(pattern==='intercept'&&s.motif==='water'))caster.scale-=.32*arc(phase(t,.24,.83));
    if(s.kind==='guard'&&pattern==='intercept')caster.x=mix(caster.x,55,ease(phase(t,.3,.53)));
    if(s.id===8){
      const brace=ease(phase(t,.08,.30))*(1-ease(phase(t,.76,.96)));
      caster.x=home[0]-9*brace-3*arc(phase(t,.55,.63));
      caster.y=home[1]+9*brace;
    }
    if(s.id===134){
      const approach=ease(phase(t,.24,.52));
      caster.x=mix(home[0],actors.ally.x+14,approach);
      caster.y=mix(home[1],actors.ally.y-3,approach);
    }
    if(pattern==='sleep'){caster.y+=5*ease(phase(t,.26,.50));caster.scale-=.12*ease(phase(t,.26,.50));}
    if(pattern==='sacrifice'||pattern==='double-sacrifice')caster.visible=t<.52;
    if(s.kind==='guard'&&s.shape==='line'&&pattern==='counter'){
      const hit=[.31,.48].map(n=>arc(phase(t,n,n+.08)));
      caster.x-=4*Math.max(...hit);
      actors.primary.x-=9*(arc(phase(t,.15,.31))+arc(phase(t,.32,.48)));
    }
    if(pattern==='transform'&&t>=.52)caster.form='primary';
    if(s.kind==='throw'){
      const u=phase(t,.39,.68);
      dest.x=mix(homes[destName][0],pattern==='overhead'?caster.x-46:260,ease(u));dest.y-=46*arc(u);
    }
    if((s.kind==='guard'&&['repel','counter','roll'].includes(pattern)&&s.shape!=='line')||pattern==='sleep'){
      const startX=pattern==='roll'?180:caster.x+68;
      actors.primary.x=mix(startX,caster.x+22,ease(phase(t,.22,.45)))+(s.id===14?6:35)*ease(phase(t,.49,.65));
      if(t>.22 && t<.45)actors.primary.walkDistance=startX-actors.primary.x;
    }
    for(const id of targets.filter(offensive)){
      const a=actors[id];
      const shift=ease(phase(t,.52,.72));
      if(s.id===31){
        const outward=ease(phase(t,.60,.78));
        const dx=a.x-home[0],dy=a.y-home[1],length=Math.max(1,Math.hypot(dx,dy));
        a.x+=13*dx/length*outward;a.y+=13*dy/length*outward;
      }
      if(pattern==='pull')a.x-=shift*(s.kind==='bind'?a.x-100:24);
      if(pattern==='burrow-pull'){a.x=mix(a.x,250,shift*.55);a.y=mix(a.y,90,shift*.55);}
      if(pattern==='repel'||pattern==='twin-beam')a.x+=shift*15;
      if(pattern==='chase'&&targets.length===1)a.x+=13*ease(phase(t,.40,.52));
      if(pattern==='collision'&&id==='primary'){a.x+=23*shift;a.y+=15*shift;}
      if(pattern==='fissure'||(pattern==='recoil'&&s.shape==='line'))a.y+=(id==='back'?-9:9)*shift;
      if((pattern==='seed-hop'||(s.id===150&&s.slot==='skill'))&&id==='primary'&&t>.68)a.visible=false;
      if(pattern==='chase'&&targets.length>1&&id!==targets.at(-1)&&t>beat(s,targets.indexOf(id))+.08)a.visible=false;
    }
    if(pattern==='chase'&&close&&targets.length>1){
      const u=ease(phase(t,.65,.73));caster.x+=u*(actors.side.x-actors.primary.x);caster.y+=u*(actors.side.y-actors.primary.y);
    }
    if(s.slot==='skill'){
      if(s.id<=57)poseEarlyTravel(s,t,actors);
      else if(s.id>=59 && s.id<=107)poseMiddleMove(s,t,actors);
      else if(s.id>=108)poseLateTravel(s,t,actors);
      if(s.id===18 || s.id===142){
        const land=damageCues[s.id].back[0];
        const travel=ease(phase(t,.19,.36));
        const rise=phase(t,.055,.19);
        const fall=phase(t,.36,land);
        const height=130*rise*rise*(1-fall*fall);
        caster.skyFlight=true;
        caster.groundX=caster.x=mix(home[0],240,travel);
        caster.groundY=mix(home[1],85,travel);
        caster.y=caster.groundY-height;
        caster.visible=t<.19 || t>.39;
      }
      markDamage(s,e,t,actors);
    }
    return actors;
  }
  const chest = a=>a.body || [a.x,a.y-10];
  function drawFloor(c,s,t,a,p){
    if(s.id===71)return;
    const list=ids(s),primary=a[list[0]],u=phase(t,.18,.97),ring=s.shape==='ring', zone=s.shape==='zone';
    if(u<=0||u>=1)return;
    if(s.kind==='quake'&&s.pattern==='fissure'){
      const pts=[[80,101],[116,96],[129,101],[145,91],[164,94],[187,85],[197,91],[224,80],[240,83],[268,75],[287,74]];
      const shown=pts.slice(0,Math.ceil(ease(phase(t,.27,.64))*pts.length));
      if(shown.length>1){line(c,shown,p[0],4);line(c,shown,p[2],1);shown.forEach(([x,y],i)=>{if(i%2===0)line(c,[[x,y],[x+4,y+7],[x+16,y+12]],p[0],2);});}
      return;
    }
    if(s.kind==='quake'||s.kind==='burst'&&s.pattern.includes('sacrifice')){
      const x=ring?a.self.x:primary.x,y=ring?a.self.y:primary.y;
      const n=['double-ring','double-sacrifice'].includes(s.pattern)?2:1;
      for(let i=0;i<n;i++){
        const v=phase(t,.29+i*.20,.72+i*.20);
        if(v<=0||v>=1)continue;
        const r=(ring?87:40)*Math.sqrt(v);
        oval(c,x,y,r,r*.36,p[0],3);oval(c,x,y-2,r,r*.36,p[1],2);
        for(let j=0;j<10;j++){const k=j*TAU/10;glyph(c,'earth',x+Math.cos(k)*r,y+Math.sin(k)*r*.36,arc(v)*.55,0,p);}
      }
      return;
    }
    if(s.kind==='cone'&&s.pattern==='linger'){
      const f=phase(t,.44,.96);
      if(f>0&&f<1){
        const grow=Math.min(1,f*5),fade=Math.min(1,(1-f)*6);
        for(let i=0;i<19*grow;i++){
          const x=161+i*5, y=104+Math.sin(i*.6)*4+(i%3)*2;
          oval(c,x,y,7*fade,2,p[0],2);
          glyph(c,'flame',x,y-3,.39*fade*(1+.29*Math.sin(t*44+i*5)),Math.sin(i)*.3,p);
        }
      }return;
    }
    if(s.id===126){
      // The fist ignites one spot. The two fronts run around the ground before the embers die.
      const f=phase(t,.52,.97);
      if(f===0||f===1)return;
      const x=homes.primary[0],y=homes.primary[1];
      const reach=Math.min(1,f*3);
      const fade=Math.min(1,(1-f)*5);
      oval(c,x,y,24,8,'#a64a37',2,Math.PI-reach*Math.PI,Math.PI+reach*Math.PI);
      for(let i=-6;i<=6;i++){
        const age=f-Math.abs(i)*.045;
        if(age<=0)continue;
        const angle=Math.PI+i*Math.PI/6;
        const xx=x+24*Math.cos(angle),yy=y+8*Math.sin(angle);
        const flame=Math.min(1,age*18)*fade*(.8+.2*Math.sin(age*31+i));
        glyph(c,'flame',xx,yy-3,.52*flame,Math.sin(i)*.23,p);
        if(age>.1){
          const lift=(age*2+i*.31)%1;
          if(lift>0)spark(c,xx+lift*(i%3),yy-6-lift*10,(1-lift)*2.5*fade,p[2]);
        }
      }
      return;
    }
    if(zone||ring||s.pattern==='linger'||s.kind==='dive'){
      const ctr=ring||s.pattern==='puddle'?a.self:primary;
      const radius=ring?62:(s.pattern==='puddle'?29:35);
      const r=radius*(.25+.75*ease(phase(t,.15,.38)))*(1-.30*phase(t,.81,.99));
      const x=ctr.x,y=ctr.y;
      if(s.pattern==='puddle'||s.motif==='shadow'){
        const pts=[];for(let i=0;i<18;i++){const k=i*TAU/18;pts.push([x+Math.cos(k)*r*(.9+.1*Math.sin(i*5+t*9)),y+Math.sin(k)*r*.32]);}
        poly(c,pts,p[0]);
      }
      for(let i=0;i<4;i++)oval(c,x,y,r,r*.33,p[i%2],2,i*TAU/4+.12,i*TAU/4+1.32);
      if(s.motif==='flame'&&t>.50){
        for(let i=0;i<8;i++){const k=i*TAU/8;glyph(c,'flame',x+r*Math.cos(k),y+r*.32*Math.sin(k)-3,.42+.11*Math.sin(t*37+i),0,p);}
      }
    }
    if(s.pattern==='burrow'||s.pattern==='burrow-pull'){
      const x=mix(68,primary.x,ease(phase(t,.21,.46)));
      oval(c,x,mix(103,primary.y,phase(t,.21,.46)),16,5,p[0],3);
    }
  }
  function shoot(c,s,p,t,src,dst,hit,i){
    const u=phase(t,hit-.29,hit);
    if(u<=0||u>=1)return;
    const size=s.slot==='skill'?1:.76;
    const path=v=>{
      const a=s.pattern==='lob'?37:s.pattern==='homing'?18:s.pattern==='orbit'?30:3;
      return [mix(src[0],dst[0],v),mix(src[1],dst[1],v)-arc(v)*a+(s.pattern==='homing'?Math.sin(v*TAU)*13:0)];
    };
    const [x,y]=path(u);const pts=[];for(let j=0;j<=4;j++)pts.push(path(Math.max(0,u-j*.027)));
    line(c,pts,p[0],3);line(c,pts,p[1],2);
    if(s.pattern==='pulse')oval(c,x,y,4+10*u,5+9*u,p[2],1);
    if(s.pattern==='flurry')for(let j=0;j<5;j++)glyph(c,s.motif,x-j*4,y+Math.sin(j*12+u*5)*9,.4,u*5+j,p);
    glyph(c,s.motif,x,y,size,s.pattern==='lob'||s.motif==='leaf'||s.motif==='star'?u*4+i:0,p);
  }
  function solarBeam(c,t,a,layer){
    const caster=a.self, bounds=caster.bounds;
    const flower=[(bounds[0]+bounds[2])*.5-2,bounds[1]+2];
    const target=chest(a.back), end=[target[0]+25,target[1]-2];
    const [x,y]=flower, dx=end[0]-x,dy=end[1]-y;
    const charge=phase(t,.06,.55), decay=1-phase(t,.55,.70);
    if(layer==='back' && t>.06 && t<.70){
      // 从树冠间向背花汇光。三束光各有不同的落角，蓄满时收成一个焦点。
      for(let i=0;i<3;i++){
        const startX=x-48+i*30, w=(4+i*2)*charge;
        c.save();c.globalAlpha=(.12+.23*charge)*decay;
        poly(c,[[startX-w,0],[startX+w,0],[x+2,y],[x-2,y]],'#fff4a6');
        c.restore();
        for(let j=0;j<4;j++){
          const f=(charge*1.65+j/4+i*.18)%1;
          const xx=mix(startX,x,f),yy=mix(0,y,f);
          line(c,[[xx-1,yy-3],[xx,yy]],'#fff2a0',1);
        }
      }
      const radius=5+20*charge;
      for(let i=0;i<8;i++){
        const k=i*TAU/8+.27*charge, length=radius*(i%2?.64:1)*decay;
        const ux=Math.cos(k),uy=Math.sin(k);
        poly(c,[[x,y],[x+ux*length*.64-uy*2,y+uy*length*.64+ux*2],
          [x+ux*length,y+uy*length],[x+ux*length*.63+uy*2,y+uy*length*.63-ux*2]],i%2?'#eab753':'#ffe782');
      }
    }
    if(t>.535 && t<.79 && layer==='back'){
      const head=ease(phase(t,.535,.55)),tail=ease(phase(t,.68,.79));
      const power=Math.min(1,phase(t,.535,.56),1-phase(t,.70,.79));
      // 光柱的绿金外焰沿边缘翻动，白芯只留在中央，放射源始终收窄在花盘上。
      for(const [width,color] of [[15,'#90a83d'],[11,'#f4b936'],[8,'#ffde61'],[4,'#fffee3']]){
        const upper=[],lower=[];
        for(let i=0;i<=32;i++){
          const f=mix(tail,head,i/32),xx=x+dx*f,yy=y+dy*f;
          const envelope=Math.min(1,.1+f*6)*(.65+.35*Math.sin(Math.PI*f));
          const wave=1+.14*Math.sin(f*38-t*54)+.08*Math.cos(f*75+t*32);
          const r=width*power*envelope*wave;
          upper.push([xx,yy-r]);lower.unshift([xx,yy+r]);
        }
        poly(c,[...upper,...lower],color);
      }
      for(let i=0;i<8;i++){
        const f=(i/8+t*2.5)%1;if(f<tail || f>head)continue;
        const xx=x+dx*f,yy=y+dy*f+(i%2?1:-1)*(8+5*Math.sin(f*TAU-t*24))*power;
        line(c,[[xx-7,yy+1],[xx,yy],[xx+3,yy-1]],'#fffeb8',1);
      }
    }
    if(t>.55 && t<.92){
      const u=phase(t,.55,.92), spread=ease(u);
      for(const [j,key] of ['primary','back'].entries()){
        const actor=a[key], edge=actor.bounds[2]+1,base=actor.body[1];
        for(let i=0;i<8;i++){
          if((i%3===0)!==(layer==='front'))continue;
          const k=(i-3.5)*.29,dist=spread*(15+((i+j)*7)%23);
          const xx=edge+Math.cos(k)*dist, yy=base+Math.sin(k)*dist-12*arc(u)+9*u*u;
          const r=(1-u)*(i%3?4:6);
          poly(c,[[xx-r*1.8,yy+1],[xx,yy-r*.5],[xx+r,yy-1],[xx,yy+r*.55]],i%3?'#ffd959':'#e4f99a');
        }
      }
    }
    if(layer==='front' && t>.16 && t<.66){
      const r=2+4*charge*decay;
      spark(c,x,y-1,r,'#fffbd0');
    }
  }
  function hydroCannon(c,t,a,layer,port,singlePort=false){
    const caster=a.self;
    const middle=chest(a.primary);
    for(const [j,key] of (singlePort?['back']:['back','side']).entries()){
      if(a.hydroJet!==undefined&&j!==a.hydroJet)continue;
      const sign=j?1:-1;
      const x=port[0]+(singlePort?0:j?4:-2), y=port[1]+(singlePort?0:sign*3);
      const target=a[key], far=chest(target), liveEnd=a.hydroEnds?.[j];
      const endX=liveEnd?.[0]??far[0]+15;
      const cross=liveEnd ? .55 : clamp((middle[0]-x)/(endX-x||1));
      const split=Math.max(.01,Math.min(.99,cross));
      function center(f){
        if(liveEnd)return [mix(x,endX,f),mix(y,liveEnd[1],f)+sign*Math.sin(Math.PI*f)*3];
        const extend=Math.max(0,(f-split)/(1-split));
        const yy=mix(y,middle[1],Math.min(1,f/split))+extend*(far[1]-middle[1]);
        const bend=f<split?Math.sin(Math.PI*f/split):Math.sin(Math.PI*extend);
        return [mix(x,endX,f),yy+sign*bend*(f<split?7:4)];
      }
      if(layer==='back' && t>.12 && t<.40){
        const v=phase(t,.12,.34),fade=1-phase(t,.33,.40);
        for(let i=0;i<8;i++){
          const k=i*TAU/8+v*2.4,r=(19-15*v)*fade;
          const xx=x+Math.cos(k)*r,yy=y+Math.sin(k)*r*.70;
          line(c,[[xx-Math.sin(k)*4,yy+Math.cos(k)*3],[xx,yy],[xx+Math.cos(k)*2,yy-1]],i%3?'#63cff1':'#d6fffb',1);
        }
      }
      if(layer==='back' && j===0 && t>.10 && t<.42){
        const drawIn=phase(t,.10,.34);
        for(let k=0;k<3;k++){
          const u=(drawIn+k/3)%1, r=9+20*(1-u);
          oval(c,caster.x,caster.y+1,r,r*.23,k===1?'#b0eced':'#64b8cb',1,.15+k*2,1.65+k*2);
        }
      }
      const head=t<.44 ? cross*ease(phase(t,.33,.44)) : mix(cross,1,ease(phase(t,.44,.53)));
      const tail=ease(phase(t,.65,.77));
      if(layer==='back' && head>tail){
        for(const [w,col] of [[1,'#256ca2'],[.77,'#36b2dc'],[.48,'#7be6fa']]){
          const upper=[],lower=[];
          for(let i=0;i<=30;i++){
            const f=mix(tail,head,i/30),[xx,yy]=center(f);
            const nose=Math.min(1,.10+(head-f)*27);
            const girth=(2+4*Math.min(1,f*5)+2*f)*(1+.19*Math.sin(35*f-t*44+j))*w*nose;
            upper.push([xx,yy-girth]);lower.unshift([xx,yy+girth]);
          }
          poly(c,[...upper,...lower],col);
        }
        for(let i=0;i<9;i++){
          const f=(t*2.8+i/9+j*.06)%1;if(f<tail||f>head)continue;
          const [xx,yy]=center(f),r=2+3*f;
          line(c,[[xx-4,yy+r],[xx-1,yy+1],[xx+1,yy-r],[xx+4,yy-r-1]],'#dbfffc',2);
        }
      }
      if(t>.52 && t<.94){
        // 高压水撞散成向上翻卷的水冠，落下后在地面汇成几段涟漪。
        const v=phase(t,.52,.94), edge=liveEnd?.[0]??target.bounds[2]+1, base=liveEnd?.[1]??target.y;
        if(layer==='back' && v<.78){
          const rise=ease(phase(v,0,.34)), fall=ease(phase(v,.34,.78));
          const height=(j?29:37)*rise*(1-fall);
          const width=8+16*rise+8*fall;
          const crest=[[0,0],[.12,-.23],[.25,-.72],[.37,-.82],[.29,-.34],
            [.56,-.90],[.73,-1],[.60,-.62],[.53,-.38],[.83,-.64],
            [1,-.68],[.81,-.42],[.63,-.20],[.48,-.06],[.30,0]];
          const wave=crest.map(([px,py])=>[edge+width*px,base+height*py]);
          poly(c,wave,'#51b6db');
          line(c,wave.slice(4,9),'#caffe9',2);
          line(c,wave.slice(9,13),'#f4fffc',1);
        }
        for(let i=0;i<12;i++){
          if((i%4===0)!==(layer==='front'))continue;
          const age=phase(v,i%4*.044,.74+i%3*.12);
          if(age<=0||age>=1)continue;
          const side=i%5===0?-1:1, distance=8+(i*11%31);
          const xx=edge+side*(4+distance*age),yy=base-(18+i*7%25)*arc(age)-3*(1-age);
          const r=(1-age)*(2+i%3);
          poly(c,[[xx-r,yy+2*r],[xx-r*.5,yy-r],[xx+1,yy-1.8*r],[xx+r,yy],[xx+r*.6,yy+r]],i%3?'#89e9fb':'#effffd');
        }
        if(layer==='back' && v>.44){
          const u=phase(v,.44,1);
          oval(c,edge+8,base+1,5+20*u,1+3*u,'#95dfdc',1,.18,2.78);
        }
      }
    }
  }
  function frostBeam(c,t,src,dst,targets,hit){
    const ice=['#437aaa','#7edfee','#f1ffff'];
    const u=phase(t,hit-.065,hit+.21);
    if(u>0&&u<1){
      const head=ease(phase(t,hit-.065,hit)),tail=ease(phase(t,hit+.06,hit+.21));
      const pts=[];
      for(let i=0;i<=22;i++){
        const f=mix(tail,head,i/22);
        const xx=mix(src[0],dst[0],f),yy=mix(src[1],dst[1],f);
        pts.push([xx,yy+(i%2?2:-2)*arc(i/22)]);
      }
      line(c,pts,ice[0],3);line(c,pts,ice[2],1);
      for(let i=2;i<22;i+=3){
        const [x,y]=pts[i],sign=i%2?1:-1;
        poly(c,[[x-4,y],[x+2,y+sign*6],[x+6,y]],ice[1]);
        line(c,[[x+2,y+sign*6],[x+6,y]],ice[2],1);
      }
      glyph(c,'ice',...pts.at(-1),.85,.95,ice);
    }
    const freeze=phase(t,hit,hit+.40);
    if(freeze>0&&freeze<1){
      const size=Math.min(1,freeze*7,(1-freeze)*4);
      for(const [x,y] of targets){
        for(const side of [-1,1]){
          const baseX=x+side*7, baseY=y+10;
          poly(c,[[baseX-side*4,baseY],[baseX+side*4,baseY],[baseX+side*7,baseY-size*14],[baseX,baseY-size*8]],ice[0]);
          poly(c,[[baseX,baseY-1],[baseX+side*3,baseY-1],[baseX+side*6,baseY-size*12]],ice[1]);
          line(c,[[baseX,baseY-size*7],[baseX+side*6,baseY-size*13]],ice[2]);
        }
      }
    }
  }
  function dragonBreath(c,t,src,dst){
    const u=phase(t,.25,.73);if(u<=0||u>=1)return;
    const x=mix(src[0],dst[0],u),y=mix(src[1],dst[1],u);
    const size=Math.min(1,u*6,(1-u)*9);
    const scale=pts=>pts.map(([dx,dy])=>[x+dx*size,y+dy*size]);
    const pts=[],fin=[];
    for(let i=0;i<=18;i++){
      const f=i/18,xx=x-f*56*size,yy=y+Math.sin(f*8-t*16)*5*f;
      const width=(1-f)*5*size;
      pts.push([xx,yy-width]);fin.unshift([xx,yy+width]);
    }
    poly(c,[...pts,...fin],'#6f4db2');line(c,pts,'#d7acf4',2);
    // 龙首随同一发吐息穿过前、后排，脊鬃和开合的上下颚保持向前。
    const profile=[[-13,4],[-16,-4],[-22,-12],[-12,-9],[-15,-17],[-4,-10],[0,-14],[1,-8],[7,-6],[10,-3],[17,-3],[19,0],[14,3],[7,3],[11,6],[16,5],[9,10],[1,8],[-4,4]];
    poly(c,scale(profile),'#574382');
    poly(c,scale([[-12,-5],[-16,-10],[-8,-7],[-10,-12],[-2,-7],[1,-9],[3,-5],[9,-2],[16,-2],[16,0],[6,1],[4,4],[-3,3],[-6,0],[-12,1]]),'#b290e7');
    line(c,scale([[-6,-5],[0,-3],[5,-4]]),'#ecffed',2);
    line(c,scale([[6,0],[12,0],[18,-1]]),'#ddfdff',1);
    poly(c,scale([[-8,2],[-14,10],[-13,5],[-21,7],[-15,1]]),'#7cebdc');
    for(let i=0;i<4;i++){const f=(u*2+i/4)%1;spark(c,x-8-43*f,y+Math.sin(f*9)*8,3*(1-f)*size,'#a7f7e9');}
  }
  function beam(c,s,p,t,src,dst,hit){
    const u=phase(t,hit-.18,hit+.19);if(u<=0||u>=1)return;
    const coverage=ease(phase(u,0,.43)),w=(s.pattern==='solar'?10:s.slot==='skill'?7:4)*Math.min(1,(1-u)*5);
    const end=[mix(src[0],dst[0],coverage),mix(src[1],dst[1],coverage)];
    if(s.motif==='bubble'){
      for(let i=0;i<17*coverage;i++){const f=(i+(t*8)%1)/17;glyph(c,'bubble',mix(src[0],dst[0],f),mix(src[1],dst[1],f)+Math.sin(f*16+t*18)*3,.3+.23*(i%3),0,p);}
    }else{
      ribbon(c,src,end,p,Math.max(1,Math.round(w)),s.motif==='water'?2:1,2,t*24);
      for(let i=0;i<6;i++){const f=(i/6+t*3)%1;const x=mix(src[0],end[0],f),y=mix(src[1],end[1],f);
        if(s.motif==='ice'||s.motif==='flame')glyph(c,s.motif,x,y,.46,f*2,p);
        else oval(c,x,y,2,3+w*.62,p[2],1);
      }
    }
  }
  function fireFan(c,p,t,src,v){
    const reach=ease(phase(v,0,.53));
    const fade=Math.min(1,(1-v)*3.5), length=137*reach;
    const [x,y]=src;
    // 火柱从窄喷口分出三条错拍的火舌，末梢上挑并断裂成独立火团。
    function tongue(angle,len,height,base,light){
      const profile=[0,.15,.42,.77,1.05,.78,.93,.43,.58,.15,0];
      const pts=[], tail=[];
      for(let i=0;i<profile.length;i++){
        const f=i/(profile.length-1),xx=x+len*f;
        const bend=(Math.sin(f*13+t*23+angle)*3-5*f*f)*f;
        const yy=y+angle*f+bend+12*f;
        const w=profile[i]*height*(.85+.15*Math.sin(i+t*37))*fade;
        pts.push([xx,yy-w]);tail.unshift([xx,yy+w*.74]);
      }
      poly(c,[...pts,...tail],base);
      if(light)tongue(angle*.88,len*.81,height*.49,light,null);
    }
    tongue(-17,length*.97,8.0,p[0],null);
    tongue(13,length,9.0,p[0],null);
    tongue(-16,length*.98,6.5,'#ef5135','#ffab43');
    tongue(13,length*.94,7.5,'#ef5135','#ffb13b');
    tongue(0,length*(1+.055*Math.sin(t*25)),12,'#f55c32','#ffd258');
    tongue(0,length*.58,4.5,'#fff2af',null);
    for(let i=0;i<17;i++){
      const f=(i*.618+v*1.33)%1, side=Math.sin(i*13.9);
      const xx=x+length*(.74+f*.42);
      const yy=y+11+(side*19-4)*(.4+f*.7)-10*f*f;
      glyph(c,'flame',xx,yy,(.48+.35*(1-f))*reach*fade,1.00+side*.63,i%3?p:['#b94630','#ffae43','#ffe890']);
    }
    for(let i=0;i<21;i++){
      const f=(i*.326+v*.8)%1,xx=x+length*(.24+.97*f);
      const yy=y+Math.sin(i*31)*f*24-13*f-6*Math.sin(v*7+i);
      line(c,[[xx,yy],[xx+2,yy-2]],i%2?p[2]:p[1],1);
    }
  }
  function hotGust(c,p,t,src,v){
    for(let i=0;i<4;i++){
      const f=(v*1.37+i*.25)%1;
      const x=src[0]+150*f,y=src[1]-5;
      const pts=[];
      for(let j=0;j<12;j++){const q=j/11;pts.push([x+Math.sin(q*Math.PI)*(11+8*f),y+(q-.5)*(16+48*f)]);}
      line(c,pts,i%2?'#e87548':'#ffd070',2);
      if(i%2===0)for(let k=0;k<3;k++)glyph(c,'flame',x+7*k,y+(k-1)*13*f,.35,1.15,p);
    }
  }
  const sleepDust = ['#59477e','#c7a8eb','#fff2ff'];
  const stunDust = ['#80552e','#f9ba3f','#fff8b0'];
  const creeper = ['#294f4b','#599657','#d7f09a'];
  const lullaby = ['#843e70','#f79ac0','#fff4d8'];
  const seaSong = ['#355785','#76deeb','#f6ffff'];

  function pollen(c,x,y,r,p){
    const points = [[x,y-r],[x+r*.65,y],[x,y+r],[x-r*.65,y]];
    poly(c,points,p[0]);
    spark(c,x,y,r*.85,p[1]);
    if(r>2){c.fillStyle=p[2];c.fillRect(Math.round(x)-1,Math.round(y)-1,2,2);}
  }
  function powderField(c,s,t,a,x,y){
    const caster=a.self, group=ids(s).filter(offensive).map(id=>a[id]);
    const decay=1-ease(phase(t,.80,.97));
    if(s.id===12){
      // 从蝶翼抖出的两缕银粉先越过阵线，再如帘幕般落到两个受术者之间。
      for(let j=0;j<2;j++)for(let i=0;i<19;i++){
        const v=phase(t,.15+i*.009+j*.035,.45+i*.012+j*.035);
        if(v<=0||v>=1)continue;
        const xx=mix(caster.x+8,x+(i%5-2)*10,v);
        const yy=mix(caster.y-25,y-4,v)-Math.sin(Math.PI*v)*(34+j*11)+Math.sin(i+v*6)*3;
        pollen(c,xx,yy,i%5===0?4:2,sleepDust);
      }
      if(t<.39)return;
      const v=phase(t,.39,.94), width=36*ease(phase(v,0,.23));
      for(let i=0;i<6;i++){
        const xx=x+Math.cos(i*2.4)*width*.72, yy=y-7+Math.sin(i*2.4)*9-4*v;
        c.save();c.globalAlpha=.46*decay;
        glyph(c,'smoke',xx,yy,.82*decay+.14*Math.sin(i+v*4),0,sleepDust);c.restore();
      }
      for(let i=0;i<24;i++){
        const f=(v*.88+i*.319)%1, u=((i*11)%23)/22;
        pollen(c,x+(u-.5)*width*2+4*Math.sin(f*5+i),y-22+f*29,(i%4===0?4:2)*decay,sleepDust);
      }
    }else if(s.id===44){
      // 臭臭花的花粉黏贴地面。蓄满后从花心向脚边放出折线，留下金色粉床。
      shoot(c,{...s,motif:'seed',pattern:'lob'},stunDust,t,[caster.x+4,caster.y-24],[x,y+9],.39,0);
      const v=phase(t,.37,.94);
      if(!v||!decay)return;
      for(let i=0;i<19;i++){
        const k=i*2.399, r=(8+i%7*4)*ease(phase(v,0,.28));
        const xx=x+Math.cos(k)*r, yy=y+8+Math.sin(k)*r*.38;
        pollen(c,xx,yy-(i%4===0?9*Math.abs(Math.sin(i+v*5)):0),(i%3?2:4)*decay,stunDust);
      }
      pollen(c,x,y+7,(5+2*Math.sin(v*8))*decay,stunDust);
      group.forEach((target,i)=>{
        const f=phase(t,.44+i*.035,.70+i*.035);
        if(f<=0||f>=1)return;
        const tipX=mix(x,target.x,ease(phase(f,0,.50)));
        const tipY=mix(y+6,target.y-7,ease(phase(f,0,.50)));
        const midX=mix(x,tipX,.5),midY=mix(y+6,tipY,.5);
        const pts=[[x,y+6],[midX-4,midY-8],[midX,midY+2],[midX+3,midY-5],[tipX,tipY]];
        line(c,pts,stunDust[0],3);line(c,pts,stunDust[2],1);
      });
    }else if(s.id===71){
      // 大食花布下静止孢囊。孢囊只在第一只来敌踏入时打开。
      const tx=136,ty=93;
      const grow=ease(phase(t,.18,.34)), trigger=phase(t,.47,.81);
      if(!grow)return;
      for(let i=0;i<6;i++){
        const k=i*TAU/6, xx=tx+Math.cos(k)*17*grow, yy=ty+Math.sin(k)*5*grow;
        line(c,[[tx,ty],[mix(tx,xx,.52),yy+2],[xx,yy]],creeper[0],2);
        glyph(c,'seed',xx,yy-2,.44*grow*decay,k*.20,creeper);
      }
      if(trigger===0){pollen(c,tx,ty-4,4.4*grow,sleepDust);return;}
      for(let i=0;i<20;i++){
        const k=i*2.399,r=(7+i%5*4)*ease(phase(trigger,0,.53));
        const xx=tx+Math.cos(k)*r;
        const yy=ty-2+Math.sin(k)*r*.38-Math.sin(trigger*Math.PI)*(18+i%4*5);
        pollen(c,xx,yy,(i%3?2:4)*decay,sleepDust);
      }
    }else{
      // 蔓藤怪先甩出放射状花粉，电粒在目标上点亮后藤鞭才收紧。
      const v=phase(t,.22,.58);
      if(v>0&&v<1){
        for(let i=0;i<22;i++){
          const k=i*2.399, r=(33+i%5*8)*ease(v);
          pollen(c,caster.x+Math.cos(k)*r,caster.y-12+Math.sin(k)*r*.48-8*arc(v),
            (i%3===0?5:3)*(1-v*.65),stunDust);
        }
      }
      for(const [i,target] of group.entries()){
        const q=phase(t,.42+i*.025,.88+i*.025);
        if(q<=0||q>=1)continue;
        const from=[caster.x+6,caster.y-12+i*4], end=[target.x,target.y-5];
        const reach=Math.min(1,q*5,(1-q)*6);
        const tip=[mix(from[0],end[0],reach),mix(from[1],end[1],reach)];
        const pts=[];
        for(let n=0;n<=15;n++){
          const f=n/15;
          pts.push([mix(from[0],tip[0],f),mix(from[1],tip[1],f)+Math.sin(f*7+q*7+i)*Math.sin(f*Math.PI)*(6-4*q)]);
        }
        line(c,pts,creeper[0],4);line(c,pts,creeper[1],2);
        if(reach===1){oval(c,tip[0],tip[1],8,4,creeper[2],2,-.45,4.9);pollen(c,tip[0]+6,tip[1]-3,4*decay,stunDust);}
      }
    }
  }

  function singingField(c,s,t,a){
    const x=a.self.x+9,y=a.self.y-19, swell=phase(t,.18,.94);
    if(!swell||swell===1)return;
    c.save();
    c.globalAlpha*=1-ease(phase(swell,.82,1));
    if(s.id===40){
      // 胖可丁唱出三个分离的音节，近身声环跟着每次开口扩展。
      for(let i=0;i<3;i++){
        const f=phase(t,.17+i*.15,.57+i*.15);
        if(!f||f===1)continue;
        const r=8+54*ease(f), bright=arc(f);
        oval(c,x,y+11,r,r*.42,lullaby[0],3,-.85,2.65);
        oval(c,x,y+10,r,r*.42,lullaby[2],1,-.85,2.65);
        const nx=x+8+f*(22+i*4), ny=y-8-Math.sin(f*Math.PI)*14-i*3;
        glyph(c,'note',nx,ny,.93*bright,-.2+i*.17,lullaby);
        spark(c,x+3,y-2,6*arc(phase(f,0,.45)),lullaby[2]);
      }
    }else{
      // 拉普拉斯的长音如潮。两条交错的谱线从颈侧绕过队伍，音符沿浪脊行进。
      for(let lane=0;lane<2;lane++){
        const r=(37+lane*19)*ease(phase(swell,0,.26))*(1-.23*phase(swell,.78,1));
        const sweep=ease(phase(swell,.04+lane*.05,.43+lane*.05));
        if(!sweep)continue;
        const pts=[];
        for(let j=0;j<=36;j++){
          const k=-Math.PI*.8+j/36*TAU*sweep;
          pts.push([x+Math.cos(k)*r,y+8+Math.sin(k)*r*.40+3*Math.sin(k*3+swell*9+lane)]);
        }
        line(c,pts,seaSong[0],3);line(c,pts,seaSong[1],1);
        for(let i=0;i<3;i++){
          const k=-Math.PI*.8+((i/3+swell*.44+lane*.13)%1)*TAU;
          if(k>-Math.PI*.8+TAU*sweep)continue;
          const nx=x+Math.cos(k)*r, ny=y+8+Math.sin(k)*r*.40+3*Math.sin(k*3+swell*9+lane);
          if(lane===0)pollen(c,nx,ny,3,seaSong);
          else glyph(c,'note',nx,ny-4,.55+.14*Math.sin(k),-.15,seaSong);
        }
      }
    }
    c.restore();
  }

  function storm(c,s,p,t,a){
    const ring=s.shape==='ring',area=s.shape==='zone',ctr=ring?a.self:a[ids(s)[0]];
    const u=phase(t,.19,.96);if(u<=0||u>=1)return;
    const group=ids(s).filter(offensive).map(id=>a[id]);
    const x=area&&group.length>1?group.reduce((n,o)=>n+o.x,0)/group.length:ctr.x;
    const y=(area&&group.length>1?group.reduce((n,o)=>n+o.y,0)/group.length:ctr.y)-12;
    const spread=(ring?58:area?34:20)*Math.min(1,u*4), sz=Math.min(1,(1-u)*5);
    if(s.pattern==='flyby'){
      for(let i=0;i<35;i++){
        const f=i/34,xx=mix(68,263,f);
        if(xx>a.self.x&&t<.76)continue;
        const yy=mix(89,68,f)+Math.sin(i*13+t*6)*10+phase(t,.43,1)*9;
        glyph(c,'spore',xx,yy,.24*sz,i,p);
      }return;
    }
    if(s.motif==='powder'){powderField(c,s,t,a,x,y);return;}
    if(s.motif==='note'){singingField(c,s,t,a);return;}
    if(s.motif==='ice'&&s.pattern==='rain'){
      const cx=x+15,cy=y-8;
      for(let i=0;i<33;i++){
        const f=(u*1.6+i*.381)%1, row=((i*13)%31)/30;
        const xx=cx-60+f*117,yy=cy-33+row*56+f*11;
        if(i%4===0){
          const pts=[[xx-10,yy-4],[xx-3,yy],[xx+4,yy+1],[xx+9,yy-1]];
          line(c,pts,p[0],2);line(c,pts,p[2],1);
        }else if(i%3===0)glyph(c,'ice',xx,yy,.60*sz,f*4+i,p);
        else{spark(c,xx,yy,(i%2?3:2)*sz,p[2]);}
      }return;
    }
    if(s.pattern==='rain'||s.motif==='stone'){
      for(let i=0;i<11;i++){
        const v=(u*1.5+i*.337)%1,xx=x+Math.sin(i*15.3)*spread;
        glyph(c,s.motif,xx+(s.motif==='ice'?(v-.5)*27:0),y-50+v*62,(s.motif==='ice'?.46:.75)*sz,v*3+i,p);
        if(v>.86)debris(c,xx,y+12,(v-.86)/.14,p,11,4);
      }return;
    }
    if(s.motif==='wind'){
      for(let i=0;i<6;i++){const k=u*13+i;oval(c,x+Math.sin(k)*3,y+8-i*5,5+i*2,2+i*.5,p[i%3],2,k,k+4.6);}return;
    }
    const floating=['petal','seed','smoke','venom','shadow','flame'].includes(s.motif);
    if(floating){
      for(let i=0;i<12;i++){
        const k=i*2.399+u*(s.pattern==='orbit'?9:2);
        const dance=s.motif==='petal'?.35+.65*Math.abs(Math.sin(u*2*Math.PI)):1;
        const r=spread*(.3+.7*((i*11)%17)/16)*dance;
        const yy=y+Math.sin(k)*r*.4-(s.motif==='smoke'?u*12:0)-(i%3)*2;
        const size=s.motif==='smoke'?.76:s.motif==='flame'?.66:.43;
        glyph(c,s.motif,x+Math.cos(k)*r,yy,size*sz,s.motif==='petal'?k:0,p);
      }
    }else{
      for(let i=0;i<3;i++)oval(c,x,y,spread*(.48+i*.21),spread*.50,p[i],2,u*7+i*2,u*7+i*2+4.4);
      glyph(c,s.motif,x,y,.93*sz,u*3,p);
    }
  }
  function withdrawGuard(c,t,actors){
    const turtle=actors.self;
    const [left,top,right,bottom]=turtle.bounds || [turtle.x-8,turtle.y-17,turtle.x+8,turtle.y-3];
    const cx=(left+right)/2, cy=(top+bottom)/2;
    const edge=[right-1,cy-1], hit=.55;
    // A single specular glint follows the curve of the closed shell.
    if(t>.29 && t<.43){
      const q=phase(t,.29,.43),angle=mix(-2.65,-.50,q);
      const x=cx+Math.cos(angle)*(right-left)*.40,y=cy+Math.sin(angle)*(bottom-top)*.40;
      spark(c,x,y,2.6*arc(q),'#ffedb5');
    }
    const from=actors.primary.emit || chest(actors.primary);
    if(t>.36 && t<hit){
      const q=phase(t,.36,hit),x=mix(from[0],edge[0],q),y=mix(from[1],edge[1],q);
      line(c,[[x+8,y-1],[x+3,y-1],[x,y]],'#86547e',3);
      line(c,[[x+7,y-2],[x,y]],'#ffdcf3',1);
    }
    if(t>=hit && t<.70){
      const q=phase(t,hit,.70);
      // Chip and needle rebound upwards on the exposed side of the shell.
      const x=edge[0]+22*q,y=edge[1]-16*q+8*q*q;
      line(c,[[x,y],[x+4*(1-q),y-4*(1-q)]],'#eab8df',2);
      spark(c,...edge,5*(1-Math.min(1,q*2.6)),'#fff6ce');
      for(let i=0;i<3;i++){
        const a=-1.05+i*.58,r=(6+i*2)*q;
        line(c,[[edge[0]+r*Math.cos(a),edge[1]+r*Math.sin(a)],
          [edge[0]+(r+3*(1-q))*Math.cos(a),edge[1]+(r+3*(1-q))*Math.sin(a)]],'#ffd88d',1);
      }
    }
  }
  function guard(c,s,p,t,a){
    const u=phase(t,.19,.89);if(u<=0||u>=1)return;
    const x=a.self.x+19,y=a.self.y-20,h=24*Math.min(1,u*5,(1-u)*5);
    if(s.id===8){withdrawGuard(c,t,a);return;}
    if(s.id===134){
      const cx=a.self.x,cy=a.self.y-9;
      const grow=ease(phase(t,.19,.44))*(1-ease(phase(t,.72,.89)));
      const hit=.55;
      {
        const water=colors['水'];
        for(let i=0;i<2;i++){
          const pts=[];
          for(let j=0;j<=24*grow;j++){
            const v=j/24;
            pts.push([mix(homes.self[0]+7,cx-7,v),mix(homes.self[1]+1,a.self.y+1,v)+i*2+Math.sin(v*8-t*14)*1.4]);
          }
          line(c,pts,water[i+1],i===0?2:1);
        }
        const splash=phase(t,hit,hit+.22);
        if(splash>0&&splash<1)for(let i=0;i<7;i++){
          const xx=cx+17+(i-2)*5*splash, yy=cy-4-arc(splash)*(10+i%3*6)+splash*8;
          glyph(c,'water',xx,yy,.3*(1-splash),i,water);
        }
      }
      const flight=phase(t,.32,hit);
      if(flight>0 && flight<1)glyph(c,'needle',mix(a.primary.x,cx+16,flight),mix(a.primary.y-11,cy-4,flight),.8,Math.PI,colors['一般']);
      const contact=phase(t,hit,hit+.11);
      if(contact>0&&contact<1)spark(c,cx+16,cy-4,8*(1-contact),'#fffbd6');
      return;
    }
    if(s.pattern==='intercept'||s.pattern==='wall'){
      if(s.id===122&&t>.58){
        const z=phase(t,.58,.83);
        if(z<1)for(let i=0;i<7;i++){
          const an=i*2.40,xx=x+Math.cos(an)*z*20,yy=y+Math.sin(an)*z*16+z*z*10;
          const r=(1-z)*6;
          poly(c,[[xx,yy-r],[xx+r,yy+1],[xx-r*.4,yy+r*.4]],p[1+i%2]);
        }
        return;
      }
      const w=s.pattern==='wall'?11:8;
      const pts=[[x-w,y-h*.68],[x+1,y-h],[x+w,y-h*.78],[x+w,y+h*.57],[x-2,y+h],[x-w,y+h*.77]];
      c.save();c.globalAlpha=.55;poly(c,pts,p[1]);c.restore();
      line(c,[...pts,pts[0]],p[0],3);line(c,[...pts,pts[0]],p[2],1);
      line(c,[[x-4,y+3],[x+4,y-6]],p[2],2);
      if(s.pattern==='intercept'){
        const f=phase(t,.33,.57);
        if(f>0&&f<1)glyph(c,'needle',mix(a.primary.x,x+4,f),mix(a.primary.y-15,y,f),.83,Math.PI,colors['一般']);
        burst(c,x+5,y,phase(t,.56,.76),p,14);
        if(s.id===122&&t>.57){for(let i=0;i<5;i++)line(c,[[x,y],[x+(i-2)*3,y+(i%2?1:-1)*h]],p[0],1);}
      }
    }else{
      const cx=a.self.x,cy=a.self.y-15;
      for(let i=0;i<6;i++){const k=i*TAU/6+u*2;oval(c,cx,cy,20,18,p[i%3],2,k,k+.75);}
      glyph(c,s.motif,cx+14,cy-7,.60,0,p);
      if(s.pattern==='counter'&&s.shape==='line'){
        for(const arrival of [.31,.48]){
          const z=phase(t,arrival-.12,arrival);
          if(z>0&&z<1)glyph(c,'stone',mix(a.primary.x,cx+9,z),mix(a.primary.y-14,cy,z)-6*arc(z),.57,z*2,colors['岩石']);
          burst(c,cx+11,cy,phase(t,arrival,arrival+.10),p,11);
        }
        if(t>.31&&t<.70){const power=Math.min(1,(t-.30)*5);spark(c,cx+13,cy,4+6*power,p[2]);}
      }
      if(s.pattern==='counter'&&t>.52){
        if(s.shape==='line')beam(c,{...s,motif:'light'},p,t,[cx+12,cy],chest(a.back),.74);
        else shoot(c,{...s,motif:'needle'},colors['毒'],t,[cx+10,cy],chest(a.primary),.73,0);
      }
    }
  }
  function drawBaseEffects(c,s,e,t,layer,a) {
    if(t<=0||t>=1)return;
    if(s.slot==='basic'){
      if(s.rangeMode==='projectile' && layer==='back'){
        s.timing.releases.forEach((release,i)=>drawPellet(c,e,t,a,{release,contact:s.timing.contacts[i]}));
      }else if(layer==='front')drawBasicContact(c,s,e,t,a);
      return;
    }
    const targetIds=ids(s), enemyIds=targetIds.filter(offensive);
    let p=colors[e.type]||colors['一般'];
    if(s.motif==='petal')p=['#984563','#fa8cac','#ffe5be'];
    if(s.pattern==='sacrifice')p=['#a74335','#ff9c38','#fff9ce'];
    if(s.pattern==='double-sacrifice')p=['#684c70','#be8aa8','#e8d8e8'];
    if(s.slot==='skill' && s.id===26){
      for(const [j,id] of enemyIds.entries()){
        const from=j?chest(a[enemyIds[j-1]]):a.self.head||chest(a.self);
        discharge(c,t,impact(s,id,0),from,chest(a[id]),j,layer,a.self);
      }
      return;
    }
    if(layer==='back'){drawFloor(c,s,t,a,p);return;}
    const caster=a.self,hand=caster.emit || [caster.x+13,caster.y-18],homeHand=hand;
    const first=a[enemyIds[0]||'primary'], end=chest(first);
    const active=s.slot==='skill',size=active?1.08:.79;
    // 起手将注意力引向施法方向，光点先收拢再释放。
    if(t<.29&&caster.visible&&s.id!==8){
      const u=phase(t,.03,.28);
      for(let i=0;i<(active?5:3);i++){
        const k=i*TAU/(active?5:3)-.4,r=mix(active?24:15,4,u);
        spark(c,hand[0]+Math.cos(k)*r,hand[1]+Math.sin(k)*r,arc(u)*(active?3:2),p[1+i%2]);
      }
      if(['solar','focus','tri-color'].includes(s.pattern))glyph(c,'star',hand[0],hand[1],.78*u,t*6,p);
    }
    if(s.kind==='field'){
      if(s.pattern==='splash'&&s.motif==='seed'){
        shoot(c,s,p,t,homeHand,end,.52,0);
        if(t>.57){const v=phase(t,.57,.88);for(let i=0;i<14;i++){const k=i*TAU/14,r=v*34;glyph(c,'spore',end[0]+r*Math.cos(k),end[1]+r*Math.sin(k)*.65,.43*(1-v),0,p);}}
      }else storm(c,s,p,t,a);
    }
    if(s.kind==='guard')guard(c,s,p,t,a);
    if(s.kind==='heal'||s.kind==='buff'){
      if(s.pattern==='hop'){debris(c,caster.x,103,phase(t,.72,.98),p,18,8,true);return;}
      const u=phase(t,.18,.88);
      if(u>0&&u<1){
        if(s.kind==='heal'&&s.shape==='ally'){
          for(const [i,id] of targetIds.entries()){
            const b=chest(a[id]),start=i?chest(a[targetIds[0]]):hand;
            const f=phase(t,.25+i*.22,.54+i*.2);
            if(f>0&&f<1){glyph(c,'heart',mix(start[0],b[0],f),mix(start[1],b[1],f)-12*arc(f),i?.48:.8,0,p);}
            const v=phase(t,.48+i*.2,.72+i*.2);if(v>0&&v<1)oval(c,...b,15*v,12*v,health[1],2);
          }
        }else{
          for(let i=0;i<4;i++){
            const k=i*TAU/4+u*5, v=(u+i/4)%1;
            if(s.motif==='blade')glyph(c,'blade',caster.x+Math.cos(k)*21,caster.y-18+Math.sin(k)*15,.7,k+1.3,p);
            else{const xx=caster.x+Math.cos(k)*17,yy=caster.y-6-26*v;spark(c,xx,yy,5*arc(v),p[1+i%2]);}
          }
          if(s.pattern==='follow-slash'&&t>.68)glyph(c,'claw',end[0],end[1],arc(phase(t,.68,.88))*1.3,0,p);
        }
      }
    }
    if(s.kind==='copy'){
      const f=phase(t,.16,.53);
      if(f>0&&f<1){
        const ctr=s.pattern==='echo'?end:chest(caster);
        glyph(c,s.motif,ctr[0],ctr[1]-17,.66+.34*arc(f),f*4,p);
        oval(c,...ctr,19*arc(f),21*arc(f),p[2],2);
      }
      if(s.pattern==='metronome')beam(c,{...s,motif:'ice'},colors['冰'],t,hand,chest(a.back),.62);
      if(s.pattern==='transform'){const u=phase(t,.4,.66);if(u>0&&u<1)burst(c,...chest(caster),u,p,23);}
    }
    if(s.kind==='beam'){
      if(s.pattern==='tri-color'){
        for(let i=0;i<3;i++)beam(c,s,[colors['火'],colors['冰'],colors['电']][i],t,[hand[0],hand[1]+(i-1)*13],end,.52);

      }else{
        const b=a[enemyIds.at(-1)]||first;
        const tip=s.shape==='line'?[b.x+22,b.y-11]:chest(b);
        if(s.slot==='skill'&&s.id===87)frostBeam(c,t,hand,tip,enemyIds.map(id=>chest(a[id])),.47);
        else if(s.slot==='skill'&&s.id===148)dragonBreath(c,t,hand,tip);
        else beam(c,s,p,t,hand,tip,.52);
      }
    }
    if(s.kind==='boomerang'){
      const u=phase(t,.18,.91);
      if(u>0&&u<1){
        const travel=Math.sin(u*Math.PI),x=mix(hand[0],a.back.x+8,travel),y=mix(hand[1],a.back.y-14,travel)-Math.sin(u*TAU)*13;
        oval(c,x,y,12,8,p[1],1,u*16,u*16+3.8);
        glyph(c,'bone',x,y,1,u*16,p);
      }
    }
    if(s.kind==='drain'){
      if(s.pattern==='seed-hop'){
        shoot(c,s,p,t,homeHand,end,.40,0);
        shoot(c,{...s,pattern:'lob'},p,t,end,chest(a.side),.79,0);
        if(t>.37&&t<.66)glyph(c,'seed',end[0],end[1]-5,.8,0,p);
      }else if(s.pattern==='swoop'&&t>.40&&t<.59)glyph(c,'bite',...end,1,0,p);
      else if(s.pattern!=='swoop'&&t>.24&&t<.50)glyph(c,s.motif,...end,.7,0,p);
      for(let i=0;i<5;i++){
        const v=phase(t,.42+i*.045,.71+i*.045);if(v<=0||v>=1)continue;
        const from=s.pattern==='seed-hop'&&i>2?chest(a.side):end;
        const x=mix(from[0],68,v),y=mix(from[1],82,v)-arc(v)*(13+i*2);
        glyph(c,'water',x,y,.43,Math.PI,health);spark(c,x+6,y,2,health[2]);
      }
    }
    if(s.kind==='cone'){
      const tail=s.pattern==='linger'?.80:.71, v=phase(t,.21,tail);
      if(v>0&&v<1){
        const f=ease(phase(t,.21,.52)), len=177*f,spread=30*f,shrink=Math.min(1,(1-v)*5);
        if(s.pattern==='tri-beam'){
          for(const id of enemyIds)beam(c,s,p,t,hand,chest(a[id]),.52);
        }else if(s.motif==='flame'){
          if(s.pattern==='linger')fireFan(c,p,t,hand,v);
          else hotGust(c,p,t,hand,v);
        }else if(s.motif==='eye'){
          glyph(c,'eye',hand[0]+3,hand[1]-3,1.3*arc(v),0,p);
          for(const id of enemyIds){const b=chest(a[id]);ribbon(c,hand,[mix(hand[0],b[0],f),mix(hand[1],b[1],f)],p,1);}
        }else{
          for(let i=0;i<5;i++){
            const d=i/4*2-1;
            const b=[hand[0]+len,hand[1]-5+spread*d];
            if(s.motif==='water'||s.motif==='flame')ribbon(c,hand,b,p,Math.max(1,Math.round(shrink*(s.motif==='flame'?4:3))),3,2,t*22+i);
            for(let j=0;j<6;j++){
              const z=(j/6+v*1.7+i*.11)%1;
              const x=mix(hand[0],b[0],z),y=mix(hand[1],b[1],z);
              glyph(c,s.motif,x,y,(.17+.61*z)*shrink,s.motif==='flame'?1.2:0,p);
            }
          }
        }
      }
    }
    for(const [j,id] of enemyIds.entries()){
      const target=a[id],dst=chest(target);
      for(let i=0;i<hitsOf(s);i++){
        if(!involved(s,id,i))continue;
        const hit=impact(s,id,i), v=phase(t,hit-.105,hit+.10);
        switch(s.kind){
          case 'shot':
            shoot(c,s,p,t,hand,dst,hit,i);break;
          case 'bolt': {
            const previous=j?chest(a[enemyIds[j-1]]):hand;
            if(s.slot==='skill'){
              if(s.id===82){magneticWave(c,t,hit,previous,dst,j);break;}
              if(s.id===135){pursuitThunder(c,t,hit,a.self,target,j?a[enemyIds[j-1]]:a.self,j>0);continue;}
              if(s.id===145){stormThunder(c,t,hit,end,dst,j,hand);break;}
            }
            const f=phase(t,hit-.095,hit+.094);
            if(f>0&&f<1){
              const z=ease(phase(f,0,.4));bolt(c,previous,[mix(previous[0],dst[0],z),mix(previous[1],dst[1],z)],p,t,6);
              if(s.pattern==='pulse')oval(c,...dst,15*f,15*f,p[1],2);
            }break;
          }
          case 'melee':
            if(j===0||s.pattern==='chase'){
              if(v>0&&v<1){
                const x=dst[0]-mix(20,-1,ease(phase(v,0,.55))),y=dst[1]+(i%2?3:-3)-(s.pattern==='stomp'?(1-v)*16:0);
                glyph(c,s.motif,x,y,size*(.78+.42*arc(v)),(i%2?-.14:.14),p);
                if(['flame','ice','lightning'].includes(s.motif))glyph(c,'fist',x-5,y+3,.68,0,p);
              }
            }else if(s.pattern==='chain'&&v>0&&v<1)bolt(c,end,dst,p,t);
            else if(s.pattern==='splash'&&v>0&&v<1){const z=ease(v);glyph(c,s.motif,mix(end[0],dst[0],z),mix(end[1],dst[1],z),.58,z,p);}
            break;
          case 'bind':{
            const f=phase(t,.2,.88);if(f<=0||f>=1)break;
            const z=Math.min(1,f*4,(1-f)*6), tip=[mix(hand[0],dst[0],z),mix(hand[1],dst[1],z)];
            if(s.motif==='web'){glyph(c,'web',...tip,z*1.6,t*.8,p);}
            else if(s.motif==='shell'){glyph(c,'bite',...tip,z*1.4,0,p);}
            else if(s.motif==='shadow'||s.motif==='psychic'){glyph(c,'psychic',...tip,z*1.55,t*8,p);}
            else{
              ribbon(c,hand,tip,p,s.motif==='tongue'?6:3,6,1.3,t*8+j);
              if(z===1){for(let k=0;k<3;k++)oval(c,tip[0],tip[1]+(k-1)*4,10-k,4,p[k],2,-.5,4.7);}
            }break;
          }
          case 'dash':case 'dive':
            if((j===0||s.pattern==='chase')&&t>.20&&t<hit+.11&&caster.visible){
              for(let k=1;k<=3;k++){
                const x=caster.x-k*6,y=caster.y-14+(k%2?4:-3);
                line(c,[[x-12,y],[x,y]],p[k%3],k===1?3:2);
              }
              if(!s.pattern.startsWith('burrow'))glyph(c,s.motif,caster.x+13,caster.y-17,size*.75,s.pattern==='roll'?t*13:0,p);
            }
            if(s.pattern==='splash'&&j&&v>0&&v<1)shoot(c,s,p,t,end,dst,hit,i);
            break;
          case 'burst':{
            if(s.pattern.includes('sacrifice')){
              if(j)break;
              const beats=s.pattern==='double-sacrifice'?[.46,.65]:[.49];
              for(let k=0;k<beats.length;k++){
                const u=phase(t,beats[k],beats[k]+.28);if(u<=0||u>=1)continue;
                const x=caster.x+(k?14:0),y=caster.y-16;
                for(let h=0;h<9;h++){const an=h*TAU/9,r=u*(31+16*k);glyph(c,s.motif,x+Math.cos(an)*r,y+Math.sin(an)*r*.68,(1-u)*1.2,an,p);}
                if(s.pattern==='double-sacrifice'){
                  for(let h=0;h<11;h++){
                    const angle=h*TAU/11+k*.4, radius=u*(36+12*k);
                    const xx=x+Math.cos(angle)*radius,yy=y+Math.sin(angle)*radius*.73;
                    glyph(c,'smoke',xx,yy,(.56+.74*arc(u))*(1-u*.7),angle*.18,p);
                  }
                  oval(c,x,y,Math.sqrt(u)*(33+14*k),Math.sqrt(u)*(22+8*k),p[2],2);
                  debris(c,x,y,u,p,45,12);
                }else burst(c,x,y,u,p,37);
              }
            }else if(v>0&&v<1){glyph(c,s.motif,...dst,size*(.5+arc(v)),v*4,p);}
            break;
          }
          case 'throw':
            if(j===0&&t>.36&&t<.69){const u=phase(t,.36,.69);oval(c,...dst,18,12,p[1],2,u*7,u*7+3.6);}
            break;
        }
        const damaging=!['buff','heal','guard','copy','drain'].includes(s.kind)&&e.category!=='变化';
        const hitTime=s.kind==='throw'?.68:hit;
        if(damaging&&s.kind!=='burst'&&t>=hitTime)burst(c,...dst,phase(t,hitTime,hitTime+.17),p,j?9:active?17:12);
        if(s.kind==='dive'||s.kind==='quake')debris(c,target.x,target.y,phase(t,hit-.02,hit+.21),p,29,10,true);
      }
    }
  }
  function drawCastCharge(c,s,e,t,actors){
    const rank=e.skillRank;
    if(!(rank>=2)||t<.06||t>.30)return;
    const u=phase(t,.06,.30),p=colors[e.type]||colors['一般'];
    const [x,y]=chest(actors.self),radius=5+(1-u)*(8+rank*2);
    const count=2+rank;
    for(let i=0;i<count;i++){
      const angle=TAU*i/count+u*.7;
      spark(c,x+radius*Math.cos(angle),y+.68*radius*Math.sin(angle),
        (rank>=4?3:2)*arc(u),p[i%2+1]);
    }
    if(s.id===150){
      // 两股念力绕同一根轴向掌心收束。
      const strands=[[],[]];
      for(let step=0;step<=14;step++){
        const h=step/14,twist=Math.sin(h*TAU+u*TAU)*radius*.48;
        const yy=y-(1-h)*(14+radius);
        strands[0].push([x+twist,yy]);strands[1].push([x-twist,yy]);
        if(step%4===1)line(c,[strands[0][step],strands[1][step]],p[0]);
      }
      line(c,strands[0],p[1]);line(c,strands[1],p[2]);
    }
    if(rank>=4){
      oval(c,x,y,radius+3,radius*.68,p[1],1,u*TAU,u*TAU+Math.PI);
      if(rank===5)oval(c,x,y,radius*.8,radius+4,p[2],1,-u*TAU,Math.PI-u*TAU);
    }
  }
  const art={colors,phase,mix,ease,arc,TAU,line,oval,poly,spark,glyph,ribbon,bolt,debris,burst,chest};
  const early={front:earlyReplaceFront,back:earlyReplaceBack,draw:drawEarlyMove};
  const middle={front:middleReplaceFront,back:middleReplaceBack,draw:drawMiddleMove};
  const late={front:lateReplaceFront,back:lateReplaceBack,draw:drawLateMove};
  function drawMoveEffects(c,s,e,t,layer='front',actors=moveActors(s,e,t)){
    if(t<=0 || t>=1)return;
    if(s.slot==='skill' && (s.id===18 || s.id===142)){
      const {self}=actors;
      const land=damageCues[s.id].back[0];
      const x=self.groundX,y=self.groundY,air=colors['飞行'];
      const impact=phase(t,land,.77);
      if(layer==='front'){
        const dive=phase(t,.40,land);
        if(dive>0 && dive<1){
          for(const offset of [-11,9]){
            const px=x+offset;
            line(c,[[px,self.y-33],[px,self.y-15]],air[2],1);
          }
        }
        debris(c,x,y,impact,colors['地面'],23,8,true);
      }else if(impact>0 && impact<1){
        const radius=5+23*ease(impact);
        c.save();c.globalAlpha=1-impact;
        oval(c,x,y,radius,radius*.32,air[2],1);
        c.restore();
      }
      return;
    }
    if(s.slot==='skill' && s.id===3){solarBeam(c,t,actors,layer);return;}
    if(s.slot==='skill' && s.id===9){
      hydroCannon(c,t,actors,layer,s.singleWaterPort?actors.self.head:actors.self.hand,s.singleWaterPort);
      return;
    }
    if(s.slot==='skill' && s.id===22)hydroCannon(c,t-.10,actors,layer,actors.self.emit);
    const book=s.slot==='skill' ? (s.id<=57 ? early : s.id<=107 ? middle : late) : null;
    if(!book || !book[layer].has(s.id))drawBaseEffects(c,s,e,t,layer,actors);
    if(book)book.draw(c,s,e,t,layer,actors,art);
  }
  function skillImpactFraction(score){
    const cues=damageCues[score.id];
    const authored=score.id===95?cues?.primary?.[0]:cues?.primary?.[0]??cues?.back?.[0]??cues?.self?.[0]??cues?.ally?.[0];
    return authored??impact(score,ids(score).find(offensive)??'primary',0);
  }
  return {moveActors,drawMoveEffects,drawCastCharge,skillImpactFraction,drawChainDischarge:discharge};
})();
