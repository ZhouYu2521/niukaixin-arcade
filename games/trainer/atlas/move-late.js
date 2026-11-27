// 关都后段招式的专属分镜。图形画在 320 × 144 的特效层上，身体与受击帧由舞台负责。
const lateReplaceFront = new Set([108,110,113,114,115,117,119,121,122,123,124,125,126,127,128,130,131,136,137,139,141,143,144,146,149,150,151]);
const lateReplaceBack = new Set([110,136,141,144,146,150,151]);

function poseLateTravel(s,t,a){
  if(s.slot!=='skill')return;
  const self=a.self;
  const fraction=(lo,hi)=>Math.max(0,Math.min(1,(t-lo)/(hi-lo)));
  const step=(lo,hi)=>{const u=fraction(lo,hi);return u*u*(3-2*u);};
  const lift=(lo,hi)=>Math.sin(Math.PI*fraction(lo,hi));
  const move=(p,x,y,dx,dy,u)=>{p.x=x+dx*u;p.y=y+dy*u;};
  switch(s.id){
    case 135:{
      // Shock 的第六帧保留了脸部和带电鬃毛。放电后收回电鬃，余雷只在敌方传播。
      const clip=moveAnchors[135][2];
      if(t>=clip[1][0]&&t<clip[1][3]){
        const cels=[[.13,0],[.27,1],[.319,2],[.362,5],[.454,2],[.50,1],[clip[1][3],0]];
        const [,cel]=cels.find(([end])=>t<end);
        self.frameOverride=clip[0]+cel;
      }
      break;
    }
    case 108:{
      // The tongue first closes around the ankles, then reels the captive onto the front line.
      const pull=step(.50,.81);
      move(a.back,235,81,-126,18,pull);
      a.back.groundY=a.back.y;
      a.back.y-=4*lift(.51,.79);
      break;
    }
    case 112:{
      for(const [i,key] of ['primary','back'].entries()){
        const hit=.52+i*.052;
        a[key].y=(i?81:93)+(i?-10:10)*step(hit,hit+.14)-3*lift(hit,hit+.10);
      }
      break;
    }
    case 114:{
      // Both vines gather toward Tangela, including the change of lane.
      const pull=step(.52,.76);
      move(a.primary,118,93,-22,5,pull);
      move(a.side,101,120,-16,-7,pull);
      break;
    }
    case 115:{
      const shove=step(.48,.66);
      move(a.primary,215,93,25,14,shove);
      a.side.x=258+7*step(.64,.73);
      a.side.y=111+3*step(.64,.73);
      break;
    }
    case 119:{
      // The fish builds speed in the water, pitches up on the crest and settles beside its target.
      const swim=step(.15,.53);
      move(self,134,101,118,-4,swim);
      self.groundY=self.y;
      self.y-=10*lift(.28,.54);
      delete self.walkDistance;
      if(t>.15&&t<.39)self.walkDistance=118*swim;
      break;
    }
    case 122:
      self.x=68;
      break;
    case 127:{
      // The thrown target travels along the horn line and strikes the next enemy before landing.
      const flight=step(.39,.68);
      move(a.primary,215,93,58,-6,flight);
      a.primary.groundY=a.primary.y;
      a.primary.y-=20*lift(.39,.68);
      a.back.x=263+27*step(.59,.76);
      break;
    }
    case 128:
    case 130:{
      const ox=s.id===128?127:115;
      const run=step(.17,.64);
      move(self,ox,101,282-ox,-6,run);
      delete self.walkDistance;
      if(t>.17&&t<.48)self.walkDistance=(282-ox)*run;
      if(s.id===128)self.x-=5*step(.64,.71);
      for(const [i,key] of ['primary','back'].entries()){
        const at=(s.id===128?.39:.36)+i*.105;
        const force=step(at,at+.16), contact=lift(at,at+.11);
        const body=a[key];
        body.x=(i?263:215)+(s.id===130?22*force:3*contact);
        body.y=(i?81:93)+(s.id===128?(i?-12:12)*force:0)-2*contact;
      }
      break;
    }
    case 142:{
      const blast=step(.52,.67);
      move(a.side,248,112,9,12,blast);
      break;
    }
    case 143:{
      // A sleeping Pokémon does not repel attackers. Let the approaching enemy stop outside its body.
      const approach=step(.24,.50);
      move(a.primary,144,94,-34,0,approach);
      delete a.primary.walkDistance;
      if(t>.24&&t<.50)a.primary.walkDistance=34*approach;
      break;
    }
    case 146:{
      // In this demonstration the lead enemy is already burning. The newly burned neighbours hold position.
      const gust=step(.51,.72);
      a.primary.x=215+22*gust;
      for(const [i,key] of ['side','back'].entries())a[key].x=(i?263:242)+3*lift(.56+i*.05,.68+i*.05);
      break;
    }
    case 149:{
      const windup=step(.055,.19);
      const first=step(.24,.40), second=step(.47,.58), third=step(.66,.76);
      self.x=139+18*windup+38*first+24*second+24*third;
      self.y=103+6*first+20*second-31*third;
      self.flightLane=true;
      delete self.walkDistance;
      if(t>.055&&t<.19)self.walkDistance=18*windup;
      break;
    }
  }
}

function drawLateMove(c,s,e,t,layer,actors,art) {
  if(s.slot!=='skill'||t<=0||t>=1)return;
  const {colors,phase,mix,ease,arc,TAU,line,oval,poly,spark,glyph,ribbon,bolt,debris,burst,chest}=art;
  const front=layer==='front', self=actors.self, [sx,sy]=chest(self);
  const emitPoint=self.emit;
  const [ex,ey]=Array.isArray(emitPoint)?emitPoint:emitPoint?[emitPoint.x,emitPoint.y]:[sx+8,sy-2];
  const target=actors[s.targets.find(k=>k!=='self'&&!k.startsWith('ally'))||'primary'];
  const [tx,ty]=chest(target);
  if(s.id===135){
    if(layer!=='back')return;
    // 锁定时贴地的短光带逐次缩进，电针触地后沿草面分岔，余光在第二个落点收住。
    const lock=ease(phase(t,.14,.43))*(1-ease(phase(t,.48,.57)));
    if(lock>0){
      for(let i=0;i<5;i++){
        const k=i*TAU/5+.32,rx=11+(1-lock)*20,ry=3+(1-lock)*6;
        const x=target.x+Math.cos(k)*rx,y=target.y+Math.sin(k)*ry;
        c.globalAlpha=lock;
        line(c,[[x+Math.cos(k)*7,y+Math.sin(k)*3],[x+Math.cos(k)*2,y+Math.sin(k)],[x,y]],'#ffd844',2);
        c.fillStyle='#ffffcf';c.fillRect(Math.round(x),Math.round(y),2,1);
      }
      c.globalAlpha=1;
    }
    for(const [o,hit,scale] of [[target,.48,1],[actors.side,.73,.62]]){
      const f=phase(t,hit,hit+.19);
      if(f<=0||f>=1)continue;
      const reach=ease(phase(f,0,.53)),fade=1-ease(phase(f,.32,1));
      c.save();c.globalAlpha=fade;
      for(let i=0;i<8;i++){
        const k=i*TAU/8+.23,p=[[o.x,o.y]],r=(20+8*(i%3))*reach*scale;
        for(let j=1;j<=4;j++){
          const angle=k+(j%2?.23:-.16);
          p.push([o.x+Math.cos(angle)*r*j/4,o.y+Math.sin(angle)*r*j*.095]);
        }
        line(c,p,'#755039',3);line(c,p,i%2?'#ffd94f':'#d0f8ff',1);
      }
      c.restore();
    }
    return;
  }
  // Anchor impacts on the near side of the torso; the face and the PMD limb carry the pose.
  function nearSide(p, height=.63){
    const [l,top,,bottom]=p.bounds??[p.x-8,p.y-18,p.x+8,p.y+1];
    return [l+1,mix(top,bottom,height)];
  }
  const [hitX,hitY]=nearSide(target);
  const [handX,handY]=self.hand||[ex,ey];
  const water=colors['水'], ice=colors['冰'], flame=colors['火'], stone=colors['岩石'], psychic=colors['超能力'];
  const rose=['#893c64','#ef73a4','#ffdfdf'], mint=['#357a76','#6fe4b1','#efffd4'];
  const air=['#496986','#a5cdd8','#f6ffff'];
  const during=(a,b)=>t>a&&t<b;
  const window=(a,b)=>arc(phase(t,a,b));
  const charge=(x,y,p,a,b,n=6)=>{
    if(!during(a,b))return;
    const u=phase(t,a,b);
    for(let i=0;i<n;i++){
      const ang=TAU*i/n+u*.85,r=mix(28,4,ease(u));
      spark(c,x+Math.cos(ang)*r,y+Math.sin(ang)*r*.66,1.7+1.8*arc(u),p[1+i%2]);
    }
  };
  function curve(count,fn){return Array.from({length:count+1},(_,i)=>fn(i/count));}
  function ridge(points,p,width=3){
    line(c,points,p[0],width+2);line(c,points,p[1],width);line(c,points,p[2],1);
  }
  function petal(x,y,dx,dy,p,w=4){
    const n=Math.max(1,Math.hypot(dx,dy)),nx=-dy/n*w,ny=dx/n*w;
    poly(c,[[x,y],[x+dx*.38+nx,y+dy*.38+ny],[x+dx,y+dy],[x+dx*.37-nx,y+dy*.37-ny]],p[0]);
    poly(c,[[x+dx*.12,y+dy*.12],[x+dx*.38+nx*.7,y+dy*.38+ny*.7],[x+dx*.88,y+dy*.88],[x+dx*.48,y+dy*.48]],p[1]);
    line(c,[[x+dx*.18,y+dy*.18],[x+dx*.78,y+dy*.78]],p[2],1);
  }
  function smoke(x,y,r,p){
    if(r<1)return;
    const pts=curve(16,u=>{const k=u*TAU,rr=r*(.85+.13*Math.cos(k*5));return[x+rr*Math.cos(k),y+rr*Math.sin(k)*.66];});
    poly(c,pts,p[0]);poly(c,pts.map(([a,b])=>[x+(a-x)*.79,y+(b-y)*.76-1]),p[1]);
    line(c,pts.slice(9,13).map(([a,b])=>[x+(a-x)*.7,y+(b-y)*.64-1]),p[2],1);
  }
  function ellipsePath(x,y,rx,ry,start,end,warp=0){
    return curve(22,u=>{const k=mix(start,end,u);return[x+rx*Math.cos(k),y+ry*Math.sin(k)+warp*u];});
  }
  function snowflake(x,y,r,p,rotation=0){
    for(let i=0;i<6;i++){
      const k=rotation+i*TAU/6,dx=Math.cos(k),dy=Math.sin(k);
      line(c,[[x,y],[x+r*dx,y+r*dy]],p[i%2+1],r>10?2:1);
      if(r>7)for(const side of [-1,1])line(c,[[x+r*.53*dx,y+r*.53*dy],[x+r*.55*dx-r*.23*dy*side,y+r*.55*dy+r*.23*dx*side]],p[2]);
    }
  }
  switch(s.id){
    case 108: { // 长舌的尖端先包住远敌，随后缩短两者间的长度。
      if(!front||!during(.13,.92))break;
      const extend=ease(phase(t,.16,.46)), release=1-ease(phase(t,.81,.93));
      const [l,top,right,bottom]=target.bounds||[tx-6,ty-8,tx+6,ty+8];
      const grip=[(l+right)/2,mix(top,bottom,.83)];
      const origin=[ex+1,ey+1],tip=[mix(origin[0],grip[0],extend*release),mix(origin[1],grip[1],extend*release)];
      const bend=9*(1-extend)+3*Math.sin(t*17);
      const pts=curve(26,u=>[mix(origin[0],tip[0],u),mix(origin[1],tip[1],u)+bend*Math.sin(u*Math.PI)]);
      line(c,pts,rose[0],3);line(c,pts,rose[1],2);line(c,pts.slice(1,-2),rose[2],1);
      if(t>.40&&t<.85){
        const coil=ellipsePath(grip[0],grip[1],Math.max(4,(right-l)*.36),2.3,.35,Math.PI*1.85);
        line(c,coil,rose[0],3);line(c,coil,rose[1],1);
        if(t>.56)for(let j=0;j<3;j++)line(c,[[right+3+j*6,grip[1]+j],[right+9+j*6,grip[1]-1+j]],rose[1],1);
      }
      break;
    }
    case 110: {
      const pl=['#5d506b','#af9cb7','#eee5d7'];
      const center=[self.x,self.y-8];
      if(!front&&t<.44){
        for(const [j,side] of [-1,1].entries()){
          const u=window(.09+j*.05,.46);if(u)oval(c,center[0]+side*8,center[1]-3*j,5+u*8,5+u*7,pl[1+j],2);
        }
      }
      for(let j=0;j<2;j++){
        const u=phase(t,.44+j*.18,.72+j*.20);if(u<=0||u>=1)continue;
        const x=center[0]+(j?12:-6), y=center[1]-(j?4:0),r=(j?85:47)*Math.sqrt(u);
        if(!front){oval(c,x,y+9,r,r*.34,pl[0],3);oval(c,x,y+7,r,r*.34,pl[2],1);}
        else{
          if(u<.42)burst(c,x,y,u/.42,j?['#71596e','#e1a985','#fff6bd']:pl,j?24:16);
          for(let i=0;i<(j?10:7);i++){const k=TAU*i/(j?10:7);smoke(x+Math.cos(k)*r*.83,y+Math.sin(k)*r*.34-u*9,9*arc(u),pl);}
        }
      }break;
    }
    case 112: {
      if(front||!during(.24,.93))break;
      for(let i=0;i<7;i++){
        const u=phase(t,.24+i*.046,.59+i*.046);if(u<=0||u>=1)continue;
        const x=92+27*i,y=102-i*3, h=(9+i)*arc(u);
        for(const side of [-1,1])petal(x,y,12,side*h,stone,3.1);
        debris(c,x,y,u,stone,16,6,true);
      }break;
    }
    case 113: {
      if(!front)break;
      charge(ex,ey,mint,.07,.30);
      for(const [i,id] of ['ally','ally2'].entries()){
        if(i&&actors.relay===false)continue;
        const start=i?chest(actors.ally):(self.launch||[ex,ey]),dest=chest(actors[id]);
        const u=phase(t,.24+i*.26,.55+i*.24);
        if(u>0&&u<1){
          const pos=v=>[mix(start[0],dest[0],v),mix(start[1],dest[1],v)-Math.sin(v*Math.PI)*(i?13:22)];
          ridge(curve(9,v=>pos(mix(Math.max(0,u-.27),u,v))),mint,i?1:3);
          const [x,y]=pos(u);oval(c,x,y,i?2:3,i?1.5:2,mint[1],1);spark(c,x-1,y-1,i?2:3,mint[2]);
        }
        const v=phase(t,.50+i*.24,.75+i*.22);
        if(v>0&&v<1){oval(c,dest[0],actors[id].y+2,(i?12:20)*v,5*v,mint[1],2);const r=(i?3:5)*arc(v);line(c,[[dest[0]-r,dest[1]-15],[dest[0]+r,dest[1]-15]],mint[2],2);line(c,[[dest[0],dest[1]-15-r],[dest[0],dest[1]-15+r]],mint[1],2);}
      }break;
    }
    case 114: {
      if(!front||!during(.19,.88))break;
      const u=phase(t,.19,.88);
      for(let i=0;i<17;i++){
        const v=Math.min(1,u*2.2),k=i*TAU/17,r=(9+(i%5)*3+30*v);
        const x=sx+Math.cos(k)*r,y=self.y-2+Math.sin(k)*r*.35-(i%3)*2;
        if(t<.65){c.fillStyle=i%3?'#c38a3b':'#fff3ac';c.fillRect(Math.round(x),Math.round(y),i%4?2:3,i%4?1:2);if(i%4===0)spark(c,x+1,y-1,2.2*arc(phase(t,.19,.65)),'#ffe890');}
      }
      for(const [j,key] of s.targets.entries()){
        const b=actors[key], [x,y]=nearSide(b,.87),u=phase(t,.40+j*.03,.80+j*.04);
        if(u<=0||u>=1)continue;
        const f=Math.min(1,u*4,(1-u)*6),o=[sx+7,self.y-3+j*2];
        const pts=curve(17,v=>[mix(o[0],x,f*v),mix(o[1],y,f*v)+Math.sin(v*7+t*10+j)*3*Math.sin(v*Math.PI)]);
        line(c,pts,'#557a51',2);line(c,pts,'#a7ce65',1);
        if(f===1)oval(c,x+2,y,4,2,'#8cb65d',1,.3,5.5);
      }break;
    }
    case 115: {
      if(!front)break;
      if(during(.45,.61)){
        const u=phase(t,.45,.61);
        for(let i=0;i<3;i++){
          const x=hitX+5+i*3, y=hitY-6+i*4;
          line(c,[[x+u*3,y],[x+4+u*5,y-2+i]],i===1?'#fff1bd':'#dca968',1);
        }
      }
      for(const [i,id] of ['primary','side'].entries()){
        const b=actors[id],u=phase(t,.35+i*.29,.75+i*.17);if(u<=0||u>=1)continue;
        const y=(b.bounds?.[1]??(b.y-18))-4;
        oval(c,b.x,y,9,3,'#ce9d46',1,u*7,u*7+4.5);
        for(let k=0;k<3;k++){const ang=u*6+TAU*k/3;spark(c,b.x+10*Math.cos(ang),y+3*Math.sin(ang),2.7*arc(u),'#ffed82');}
      }
      if(during(.58,.72))ridge([[actors.primary.x+5,actors.primary.y-11],[actors.side.x-4,actors.side.y-13]],['#9b684d','#f1ae67','#ffebb7'],2);
      break;
    }
    case 117: {
      const pl=['#505776','#81869c','#b8c3cf'];
      if(front&&during(.15,.45)){
        const [x,y]=self.launch||[ex,ey];
        const u=phase(t,.15,.45);for(let i=0;i<5;i++){const v=Math.max(0,u-i*.055);smoke(mix(x,tx,v),mix(y,ty,v)-11*arc(v),(2+5*v)*(1-i*.08),pl);}
      }
      if(during(.32,.96)){
        const u=phase(t,.32,.96), fade=Math.min(1,u*6,(1-u)*5);
        c.save();c.globalAlpha=(front?.30:.72)*fade;
        for(let i=0;i<(front?3:8);i++){const k=i*2.4;smoke(tx+Math.cos(k)*(front?27:18)+u*8,ty-5-i%3*3-Math.sin(u*7+k)*4,(7+i%4)*fade,pl);}
        c.restore();
        for(let i=0;i<3;i++){const x=tx-17+i*12;line(c,[[x,ty+12],[x+8,ty+12],[x+11,ty+10]],pl[1],1);}
      }break;
    }
    case 119: {
      if(front){debris(c,hitX,hitY,phase(t,.52,.70),water,15,7,true);break;}
      if(!during(.21,.73))break;
      const u=phase(t,.21,.73);
      for(let i=0;i<5;i++){
        const xx=mix(134,self.x,.23+i*.16),yy=mix(101,self.y,.23+i*.16);
        petal(xx,yy,-11-i*2,-(4+i*2)*arc(u),water,2.5);
      }
      if(t>.42)ridge(ellipsePath(self.x+8,self.y-6,10,10,-1.4,1.4),water,2);
      break;
    }
    case 121: {
      if(!front)break;
      charge(ex,ey,water,.08,.29,5);
      for(const [i,key] of ['back','primary','side'].entries()){
        const dest=chest(actors[key]), start=[ex,ey+(i-1)*3];
        for(let j=0;j<7;j++){
          const u=phase(t,.24+j*.037,.50+j*.037);if(u<=0||u>=1)continue;
          const x=mix(start[0],dest[0],u),y=mix(start[1],dest[1],u)+Math.sin(u*11+i)*3;
          const r=2+u*3+(j%2);oval(c,x,y,r,r*.91,water[0],2);oval(c,x,y,r-1,r*.83,water[1],1);line(c,[[x-r*.53,y-1],[x-r*.36,y-r*.5],[x+1,y-r*.62]],water[2]);
        }
        debris(c,...dest,phase(t,.51,.76),water,18,8);
      }break;
    }
    case 122: {
      if(!front)break;
      // A standing plane beyond the fingertips, never over the mime's hands or head.
      const x=Math.max(self.bounds?.[2]??sx+8,handX)+6;
      const floor=self.bounds?.[3]??self.y+2, y=floor-14, grow=ease(phase(t,.18,.38));
      const a=[x-2,y-14*grow],b=[x+5,y-19*grow],d=[x-2,y+14*grow],f=[x+5,y+9*grow];
      if(during(.18,.56)){
        c.save();c.globalAlpha=.16*grow;poly(c,[a,b,f,d],psychic[1]);c.restore();
        line(c,[a,b,f,d,a],psychic[0],2);line(c,[a,b,f],psychic[2],1);
        line(c,[[x-1,y-2],[x+2,y-5]],psychic[2],1);
      }
      if(during(.34,.56)){
        const u=phase(t,.34,.56),v=ease(u),start=actors.primary.emit||chest(actors.primary);
        const px=mix(start[0],x+4,v),py=mix(start[1],y,v);
        line(c,[[px+5,py-1],[px,py]],'#debf70',2);
      }
      if(during(.55,.86)){
        const u=phase(t,.55,.86);
        spark(c,x+5,y,5*(1-Math.min(1,u*3)),psychic[2]);
        for(let i=0;i<6;i++){const k=(i-2.5)*.49;petal(x+2+u*(8+i*3),y+Math.sin(k)*18*u+12*u*u,2+2*(i%2),-5*(1-u),psychic,1.6);}
      }break;
    }
    case 123: {
      if(!front)break;
      // Follow the PMD slicing limb. Only its momentum is painted, no extra blades.
      if(during(.18,.59)){
        const u=phase(t,.18,.59),r=Math.max(9,Math.abs(handX-sx)+5),k=u*TAU*1.35;
        const points=ellipsePath(sx,sy,r,r*.62,k-.82,k);
        line(c,points,'#6da697',2);line(c,points.slice(6),'#dcffe4',1);
      }
      for(let j=0;j<2;j++){
        const u=phase(t,.755+j*.055,.85+j*.055);if(u<=0||u>=1||Math.abs(handX-hitX)>32)continue;
        const end=[hitX+3,hitY+(j?3:-3)];
        const slash=curve(13,v=>{const z=u*v;return[mix(handX,end[0],z),mix(handY,end[1],z)+Math.sin(z*Math.PI)*(j?5:-5)];});
        line(c,slash,'#72b8ad',2);line(c,slash.slice(4),'#ecffe8',1);
        if(u>.66)spark(c,...end,3*(1-u)*3,'#ffefae');
      }break;
    }
    case 124: {
      if(!front)break;
      charge(ex,ey,rose,.06,.25,4);
      if(during(.22,.52)){const [ox,oy]=self.launch||[ex,ey],v=phase(t,.22,.52),x=mix(ox,hitX,v),y=mix(oy,hitY,v)-13*arc(v);line(c,[[x-4,y],[x-2,y-2],[x,y-1],[x+2,y-2],[x+4,y]],rose[1],2);line(c,[[x-2,y+1],[x+1,y+1],[x+3,y]],rose[2],1);}
      if(during(.16,.72)){
        const u=phase(t,.16,.52), f=1-phase(t,.53,.72), xx=tx-11,yy=ty-18;
        if(t<.53){line(c,[[xx,yy],[xx+22,yy]],'#4d596a',3);line(c,[[xx,yy],[xx+21*u,yy]],'#ffdb68',2);}
        else for(const dir of [-1,1])line(c,[[tx+dir*(3+12*(1-f)),yy+7*(1-f)],[tx+dir*(8+12*(1-f)),yy+9*(1-f)]],rose[1],2);
      }
      if(during(.5,.83)){const u=phase(t,.50,.83);for(let i=0;i<3;i++)spark(c,hitX-2+Math.sin(i*2+u*4)*6,hitY-7-14*u-i*3,2.5*(1-u),rose[1+i%2]);}
      break;
    }
    case 125:
    case 126: {
      if(!front)break;
      const electric=s.id===125,p=electric?colors['电']:flame;
      if(during(.29,.55)){
        const u=phase(t,.29,.55);
        for(let i=0;i<3;i++){
          const k=i*TAU/3+t*4,x=handX+Math.cos(k)*(4+3*arc(u)),y=handY+Math.sin(k)*(3+2*arc(u));
          if(electric)line(c,[[x-2,y+1],[x,y-1],[x+1,y],[x+3,y-2]],p[1+i%2],1);
          else petal(x,y,2*Math.sin(k),-(3+3*arc(u)),p,1.1);
        }
      }
      if(during(.50,.66)){
        const u=phase(t,.50,.66);
        spark(c,hitX,hitY,5*window(.50,.58),p[2]);
        if(electric){
          for(let i=0;i<3;i++){const y=hitY+(i-1)*5;line(c,[[hitX-3,y],[hitX-6-5*u,y+(i-1)*2],[hitX-5-8*u,y-1],[hitX-8-9*u,y-2]],p[1+i%2],1);}
        }else debris(c,hitX,target.y,Math.min(1,u*1.1),flame,15,8,true);
      }
      if(electric&&during(.57,.76)){
        const u=phase(t,.57,.76),start=[target.bounds?.[2]??tx+5,hitY],end=nearSide(actors.side,.70);
        const v=Math.min(1,u*2);
        const boltPoints=curve(9,f=>[mix(start[0],end[0],f*v),mix(start[1],end[1],f*v)+(f===0||f===1?0:(Math.round(f*9)%2?3:-3))]);
        line(c,boltPoints,p[1],2);line(c,boltPoints,p[2],1);
      }break;
    }
    case 127: {
      if(!front||!during(.32,.71))break;
      const u=phase(t,.32,.71);
      if(t<.44){const grip=window(.32,.44);spark(c,handX+2,handY-2,2.3*grip,'#ffe6b0');}
      if(u>.38)for(let i=0;i<3;i++)line(c,[[tx-22-i*5,ty-i*3],[tx-10,ty-i*3+1]],'#ffe8b3',1);
      break;
    }
    case 128: {
      if(!front)break;
      if(during(.17,.58)){
        const u=phase(t,.17,.58);for(let i=0;i<4;i++){const xx=self.x-7-i*9,yy=self.y+1+(i%2)*2;smoke(xx,yy,arc(u)*(3+i*.8),['#8d7964','#c8b995','#f7deb2']);}
        for(let j=0;j<2;j++)line(c,[[self.x-12-(j*2),self.y-5-j*4],[self.x-17-(j*2),self.y-5-j*4]],'#dfbc83',1);
      }
      if(during(.66,.82)){const u=phase(t,.66,.82);for(const sign of [-1,1])line(c,[[sx+sign*(17-7*u),sy-8],[sx+sign*(12-6*u),sy-3],[sx+sign*(16-8*u),sy+3]],'#f28868',2);}
      break;
    }
    case 130: {
      if(front){
        if(actors.waterfallImpacts){
          for(const {x,y,age} of actors.waterfallImpacts)debris(c,x,y+1,Math.min(1,age/.19),water,19,8,true);
        }else for(const [i,key] of s.targets.entries()){
          const b=actors[key];debris(c,b.x,b.y+1,phase(t,.36+i*.105,.55+i*.105),water,19,8,true);
        }
        break;
      }
      if(!during(.20,.76))break;
      const u=phase(t,.20,.76),r=arc(u);
      const x=self.x+11,y=self.y;
      const pts=[[x-58*r,y+2],[x-37*r,y-2],[x-21*r,y-10*r],[x-7*r,y-19*r],[x+8*r,y-15*r],[x+14*r,y-8*r],[x+6*r,y-11*r],[x+2*r,y-6*r],[x+10*r,y+1]];
      poly(c,pts,water[1]);line(c,pts.slice(1,8),water[2],2);for(let i=0;i<5;i++)line(c,[[x-9-i*9,y-3],[x-16-i*9,y+1]],water[2],1);
      break;
    }
    case 131: {
      if(!during(.16,.95))break;
      const u=phase(t,.16,.95), swell=ease(phase(t,.16,.40))*(1-ease(phase(t,.82,.95)));
      const cx=self.x+4,cy=self.y+1,notes=['#507b99','#75b9dc','#ddfbff'];
      // Far staff lines pass behind the neck. The front of the wave remains at lawn height.
      for(let i=0;i<2;i++){
        const rx=(34+i*16)*swell,ry=rx*.29;
        if(rx<1)continue;
        const start=front?0:Math.PI;
        const pts=curve(26,v=>{const k=start+v*Math.PI;return[cx+Math.cos(k)*rx,cy+Math.sin(k)*ry+Math.sin(k*4+u*7+i)*1.7];});
        line(c,pts,notes[i],front?1:2);
        for(let j=0;j<2;j++){const k=(u*3+j*Math.PI+i*1.2)%TAU;if((Math.sin(k)>0)!==front)continue;
          const x=cx+Math.cos(k)*rx,y=cy+Math.sin(k)*ry;
          glyph(c,'note',x,y-3,.34,0,notes);
        }
      }break;
    }
    case 136: {
      if(!during(.14,.95))break;
      const u=phase(t,.14,.95), size=Math.min(1,u*5,(1-u)*5),cx=tx,cy=actors.primary.y;
      // 独立的水平轨迹, 螺旋前半在身体前，后半绕到身体背后。
      for(let j=0;j<(front?1:3);j++){
        const start=front?0:Math.PI, radius=(20+j*4)*size;
        const pts=curve(23,v=>{const ang=start+v*Math.PI;return[cx+Math.cos(ang)*radius,cy+Math.sin(ang)*radius*.39-j*6+1.8*Math.sin(ang*4-t*18)];});
        line(c,pts,flame[0],3);line(c,pts,flame[1],2);
        for(let i=0;i<3;i++){const k=(t*8+i*TAU/3+j*.7)%TAU;if((Math.sin(k)>0)!==front)continue;
          const x=cx+Math.cos(k)*radius,y=cy+Math.sin(k)*radius*.39-j*6;petal(x,y,5*Math.sin(k),-5-j,flame,2.5);}
      }break;
    }
    case 137: {
      if(!front)break;
      const types=[flame,ice,colors['电']];
      const center=[Math.max(ex+11,(self.bounds?.[2]||ex)+9),ey];
      if(during(.12,.32)){const u=phase(t,.12,.32);spark(c,mix(ex,center[0],u),ey,2.4*arc(u),ice[2]);}
      for(let i=0;i<3;i++){
        const ang=i*TAU/3-Math.PI/2,r=12+8*window(.10,.35),x=center[0]+Math.cos(ang)*r,y=center[1]+Math.sin(ang)*r;
        if(during(.10,.51))glyph(c,['flame','ice','lightning'][i],x,y,.55*window(.10,.56),0,types[i]);
        if(during(.32,.65)){
          const u=ease(phase(t,.32,.52)),d=[mix(x,tx,u),mix(y,ty,u)],w=2+2*window(.33,.64);
          ribbon(c,[x,y],d,types[i],Math.round(w),0);
        }
      }
      burst(c,tx,ty,phase(t,.52,.73),['#67577d','#dba9de','#fff9ce'],20);
      break;
    }
    case 139: {
      if(!front)break;
      charge(ex,ey,water,.06,.26);
      if(!during(.22,.77))break;
      const u=phase(t,.22,.77),reach=ease(phase(t,.22,.47)),fade=Math.min(1,(1-u)*5);
      const end=chest(actors.back),length=(end[0]-ex+10)*reach,width=27*reach;
      const top=curve(18,v=>[ex+length*v,ey-width*v+Math.sin(v*19-t*20)*2*v]);
      const bottom=curve(18,v=>[ex+length*v,ey+width*v*.75+Math.sin(v*22-t*22)*2*v]);
      c.save();c.globalAlpha=.17*fade;poly(c,[...top,...bottom.slice().reverse()],water[1]);c.restore();
      const nozzle=curve(12,v=>[ex+length*.29*v,ey+Math.sin(v*9-t*16)*v]);
      line(c,nozzle,water[1],Math.max(1,Math.round(4*fade)));line(c,nozzle,water[2],1);
      c.save();c.globalAlpha=.70*fade;line(c,top,water[1],2);line(c,bottom,water[1],2);c.restore();
      // Denser water at the shell mouth; open water at distance preserves enemy silhouettes.
      for(let i=0;i<4;i++){
        const v=(u*2+i/4)%1, r=(3+v*11)*reach;
        if(r>.6)line(c,ellipsePath(ex+length*v*.50,ey,r*.34,r,-1.4,1.42),water[i%2+1],i%2?1:2);
      }
      for(let i=0;i<9;i++){
        const v=(u*1.6+i*.137)%1, x=ex+length*(.66+.34*v),y=ey+(i%3-1)*width*(.66+.34*v);
        if(v>.06&&v<.94)glyph(c,'water',x,y,.18+.20*arc(v),-.2+i%3*.20,water);
      }
      break;
    }
    case 141: {
      const drops=[[-16,-3,.24,1.08],[13,5,.29,.80],[1,-8,.36,1.25],[-24,4,.45,.70],[21,-4,.50,.83]];
      for(let i=0;i<drops.length;i++){
        const [dx,dy,at,scale]=drops[i],x=tx+dx,y=actors.primary.y+dy,u=phase(t,at,at+.32);
        if(!front&&during(at-.10,at+.41)){const r=3+7*ease(u);oval(c,x,y,r,r*.32,stone[0],2);}
        if(front&&u>0&&u<1){
          const yy=mix(y-53,y-7,u*u);line(c,[[x+5,yy-12],[x+2,yy-5]],stone[2],2);glyph(c,'stone',x+(1-u)*8,yy,scale,.6*u+i,stone);
        }
        if(front)debris(c,x,y,phase(t,at+.29,at+.50),stone,18,7,true);
      }break;
    }
    case 143: {
      if(!front)break;
      if(during(.14,.47)){
        const u=phase(t,.14,.47);
        for(let i=0;i<5;i++){const k=TAU*i/5,rx=(self.bounds?Math.max(12,(self.bounds[2]-self.bounds[0])*.56):12)+10*u;const x=sx+Math.cos(k)*rx,y=sy+Math.sin(k)*rx*.55-6*u;line(c,[[x-2,y+1],[x,y-1],[x+2*(1-u),y]],['#8a7195','#9d9c73','#db985d'][i%3],1);}
      }
      if(during(.35,.60)){const u=phase(t,.35,.60);for(let j=0;j<2;j++)oval(c,sx,self.y-1-j*4-u*5,12+u*8,4,mint[1+j],1);spark(c,sx+7,sy-12,6*arc(u),mint[2]);}
      if(during(.55,.98)){const u=phase(t,.55,.98);
        // Snoring is a small expanding breath just outside the nose; UI status lives beside the stage.
        const nose=self.head||[sx+7,sy-4];
        for(let i=0;i<2;i++){
          const f=(u*1.65+i*.50)%1,x=nose[0]+4+f*7,y=nose[1]-3-f*7;
          const r=1.1+2.2*arc(f);
          oval(c,x,y,r,r*.64,'#a6d1cf',1,-2.7,1.25);
        }
        oval(c,sx-1,self.y+2,16+Math.sin(t*21)*2,3,'#9ebea9',1);
      }break;
    }
    case 144: { // 急冻鸟：冰羽聚出风眼，雪环一内一外围绕整支敌阵旋转。
      const cx=(actors.primary.x+actors.back.x+actors.side.x)/3, cy=(actors.primary.y+actors.back.y+actors.side.y)/3-12;
      const u=phase(t,.15,.95),ramp=ease(phase(t,.18,.49))*(1-ease(phase(t,.74,.96)));
      const frost=['#4778a3','#91e6ef','#f4ffff'];
      if(during(.06,.34)&&front){
        for(const sign of [-1,1])for(let i=0;i<3;i++)petal(sx+sign*(3+i*2),sy-5,sign*(9+i*4)*window(.06,.34),-(9+i*4)*window(.06,.34),frost,2);
        snowflake(ex,ey-6,8*window(.06,.34),frost,t*4);
      }
      if(!front&&ramp>.01){
        // Storm wall descends in two overlapping spirals. The open centre still shows the victims.
        const wall=window(.22,.72), roof=cy-48*wall;
        for(let j=0;j<2;j++){
          const cloudPath=curve(25,v=>[cx-43+v*86,roof+j*5+Math.sin(v*9+t*7+j)*4]);
          line(c,cloudPath,frost[0],3);line(c,cloudPath.slice(3,21),frost[1+j],1);
          for(let i=0;i<5;i++){
            const d=(t*1.65+i*.2+j*.12)%1;
            const k=d*4.1+i*1.45;
            const x=cx+Math.cos(k)*(30-12*d), y=mix(roof+6,cy-7,d);
            petal(x,y,3*Math.sin(k),9*wall*(1-d),frost,2*wall);
          }
        }
        c.save();c.globalAlpha=.26*ramp;
        poly(c,[[cx-62,cy-8],[cx-42,cy-26],[cx+36,cy-36],[cx+68,cy-7],[cx+46,cy+23],[cx-33,cy+24]],'#466c98');c.restore();
        for(let j=0;j<3;j++){
          const r=(29+j*12)*ramp, k=-.7+t*5+j*1.8;
          ridge(ellipsePath(cx,cy-2*j,r,r*.42,k,k+4.5),frost,j===1?2:1);
        }
        for(let i=0;i<6;i++){const k=TAU*i/6;petal(cx+Math.cos(k)*45,cy+Math.sin(k)*17,5*Math.cos(k),-(8+i%3*4)*ramp,frost,2.5);}
      }
      if(front&&during(.26,.93)){
        for(let i=0;i<23;i++){
          const k=TAU*i/23+u*(i%2?6:-4),r=(19+(i%5)*6)*ramp;
          const x=cx+Math.cos(k)*r,y=cy+Math.sin(k)*r*.45-(i%4)*5;
          if(i%6===0)snowflake(x,y,5.1*ramp,frost,k);
          else if(i%3===0)petal(x,y,8*Math.sin(k)*ramp,-4*ramp,frost,2);
          else line(c,[[x-3*ramp,y+2*ramp],[x+2*ramp,y]],frost[1+i%2],1);
        }
        const eye=window(.40,.67);
        if(eye>.01){for(let i=0;i<6;i++){const k=TAU*i/6+t*2.1;petal(cx+Math.cos(k)*15,cy+Math.sin(k)*10,Math.cos(k)*8*eye,Math.sin(k)*6*eye,frost,2);}}
      }
      if(front&&during(.76,.98)){const v=phase(t,.76,.98);for(let i=0;i<6;i++){const x=cx-32+i*13;snowflake(x,cy-6+(i%2)*7+v*9,(1-v)*(3+i%3),frost,i);}}
      break;
    }
    case 146: { // 火焰鸟：两翼展开，错列焰羽接成弧形冲击锋，再碎成余烬。
      const dawn=['#994246','#ff8b39','#fff3a2'];
      if(!front&&during(.08,.88)){
        const u=phase(t,.08,.88), cast=window(.08,.47);
        // The long first primaries make a rising V; short inner feathers attach it to the shoulders.
        if(cast>.01)for(const sign of [-1,1]){
          const wing=curve(17,v=>[sx+sign*(3+v*34)*cast,sy-7-(10+Math.sin(v*1.5)*17+v*11)*cast]);
          line(c,wing,dawn[0],4);line(c,wing,dawn[1],2);
          for(let i=1;i<7;i++){
            const v=i/7,xx=sx+sign*(3+v*34)*cast, yy=sy-7-(10+Math.sin(v*1.5)*17+v*11)*cast;
            petal(xx,yy,sign*(7+i*1.5)*cast,-(4+i*2)*cast,dawn,2.5*cast);
          }
        }
        for(const sign of [-1,1])for(let j=0;j<5;j++){
          const baseX=sx+sign*(2+j*2),baseY=sy-3-j*2;
          petal(baseX,baseY,sign*(9+j*4)*cast,-(14+j*3)*cast,dawn,3*cast);
        }
        if(u>.18)for(let i=0;i<3;i++){
          const v=phase(t,.3+i*.09,.68+i*.08);if(v<=0||v>=1)continue;
          const x=mix(sx+15,actors.back.x+8,v);
          line(c,curve(15,z=>[x-17*Math.cos((z-.5)*Math.PI),sy-5+(z-.5)*(19+v*60)]),dawn[1],2);
        }
      }
      if(front&&during(.23,.82)){
        for(let i=0;i<9;i++){
          const j=i%3, d=(Math.floor(i/3)-1),v=phase(t,.24+j*.06,.58+j*.09);if(v<=0||v>=1)continue;
          const x=mix(ex,actors.back.x+9-j*5,v),y=mix(ey,ty+d*(24+j*3),v)-Math.sin(v*Math.PI)*(14-j*5);
          const scale=.4+.65*arc(v);
          petal(x,y,18*scale,(d*8-4)*scale,dawn,4.2*scale);
          for(let k=0;k<3;k++)line(c,[[x+k*4,y-1],[x+k*4+3,y-4-d]],dawn[2],1);
        }
      }
      if(front)for(const [j,key] of ['primary','side','back'].entries()){
        const b=actors[key],v=phase(t,.51+j*.05,.84+j*.05);if(v<=0||v>=1)continue;
        for(let i=0;i<5;i++){const x=b.x+7+i*2+v*(9+i),y=b.y-9-i%3*5-13*v; spark(c,x,y,(1-v)*(2+i%2),dawn[1+i%2]);}
      }
      break;
    }
    case 149: {
      if(!front)break;
      for(const [i,key] of s.targets.entries()){
        const u=phase(t,.31+i*.18,.50+i*.18);if(u<=0||u>=1)continue;
        const b=actors[key],prev=i?actors[s.targets[i-1]]:{x:157,y:103};
        const x=mix(prev.x,b.x-12,u),y=mix(prev.y,b.y,u)-7;
        for(let j=0;j<3;j++)petal(x-j*5,y-3+j*3,-(10+j*2)*arc(u),j-1,colors['龙'],2);
        if(u>.55){const [x,y]=nearSide(b);for(let j=0;j<2;j++)line(c,[[x-6,y+j*3],[x-2,y-2+j*3],[x+1,y-4+j*3]],colors['龙'][1+j],1);}
      }
      break;
    }
    case 150: { // 超梦：两个错开的精神透镜锁定目标，长矛穿过焦点后崩裂。
      const mind=['#663e84','#d580e7','#fff6ff'];
      const hand=[ex,ey];
      const focus=[tx,ty-2];
      if(front)charge(...hand,mind,.04,.34,8);
      if(!front&&during(.14,.68)){
        const r=20*window(.14,.68), x=focus[0],y=focus[1];
        for(const sign of [-1,1]){
          const pts=curve(18,v=>[x+sign*Math.sin(v*Math.PI)*r,y+(v-.5)*r*2.4]);
          ridge(pts,mind,2);
        }
        for(let j=0;j<4;j++){const k=TAU*j/4+t*3;spark(c,x+Math.cos(k)*r*1.5,y+Math.sin(k)*r*1.1,2,mind[2]);}
      }
      if(front&&during(.23,.59)){
        const u=ease(phase(t,.30,.51)), angle=Math.atan2(ty-hand[1],tx-hand[0]),nx=Math.cos(angle),ny=Math.sin(angle);
        const x=mix(hand[0]+8,tx+9,u),y=mix(hand[1],ty,u);
        // During charge the tail sits at the real hand. The lancer only gains a trail after launch.
        const len=Math.min(18+68*window(.23,.59),Math.max(0,(x-hand[0])*nx+(y-hand[1])*ny));
        petal(x-len*nx,y-len*ny,len*nx,len*ny,mind,4+4*window(.29,.54));
        for(let i=0;i<3;i++){const offset=i*7+20;if(offset>len-5)continue;const dx=-nx*offset,dy=-ny*offset;line(c,[[x+dx,y+dy-i*2-3],[x+dx+9,y+dy-i*2-3]],mind[1],1);}
      }
      if(!front&&during(.38,.64)){
        const split=window(.38,.64);
        for(const sign of [-1,1]){
          const x=tx+sign*(3+10*split);
          const fracture=[[x,ty-33*split],[x-4*sign,ty-16*split],[x+2*sign,ty-6*split],[x-2*sign,ty+6*split],[x+sign*5,ty+20*split]];
          line(c,fracture,mind[0],3);line(c,fracture,mind[2],1);
        }
      }
      if(front&&during(.49,.78)){
        const u=phase(t,.49,.78);
        for(let i=0;i<8;i++){const k=TAU*i/8+.2;petal(tx+Math.cos(k)*u*24,ty+Math.sin(k)*u*17,Math.cos(k)*9*(1-u),Math.sin(k)*9*(1-u),mind,3*(1-u));}
        burst(c,tx,ty,Math.min(1,u*2),mind,20);
      }
      if(front&&during(.67,.90)){
        const u=phase(t,.67,.90),dest=chest(actors.side);
        for(let j=0;j<3;j++){
          const v=Math.max(0,Math.min(1,u*1.55-j*.19));
          if(v<=0||v>=1)continue;
          const x=mix(tx,dest[0],v),y=mix(ty,dest[1],v);oval(c,x,y,4+2*v,8+3*v,mind[1+j%2],1);
        }
      }break;
    }
    case 151: { // 梦幻：指尖摇摆选定冰晶，刚才的轨道收束成真正的贯穿冰束。
      const pl=['#8c4778','#ed9ebd','#fff2d0'];
      const hand=[ex,ey],orb=[ex+8,ey-13];
      if(during(.08,.45)){
        const u=phase(t,.08,.45),r=12+14*arc(u);
        if(!front){
          oval(c,...orb,r,r*.58,pl[1],1);
          for(let i=0;i<4;i++){const k=i*TAU/4+u*5.4;line(c,ellipsePath(...orb,r,r*.58,k-.44,k),pl[2],2);}
        }
        for(let i=0;i<4;i++){
          const k=i*TAU/4+u*5.4;
          if((Math.sin(k)>0)!==front)continue;
          const x=orb[0]+Math.cos(k)*r,y=orb[1]+Math.sin(k)*r*.58;
          glyph(c,['flame','lightning','leaf','ice'][i],x,y,.62*(1-u*.4),k*.22,[flame,colors['电'],colors['草'],ice][i]);
        }
        if(front){
          const sway=Math.sin(u*TAU*1.55)*6,x=hand[0]+sway;
          const guide=ellipsePath(hand[0]+2,hand[1]-6,6,4,-2.8,-1.1+sway*.12);line(c,guide,pl[1],1);
          spark(c,x,hand[1]-10,2.5*arc(u),pl[2]);
        }
      }
      const first=chest(actors.primary),last=chest(actors.back);
      const barrel=[orb[0]+3,orb[1]+3];
      const slope=(last[1]-barrel[1])/Math.max(1,last[0]-barrel[0]);
      if(front&&during(.40,.61)){
        const slide=ease(phase(t,.42,.55)), gem=[mix(orb[0],barrel[0],slide),mix(orb[1],barrel[1],slide)];
        const r=15*window(.40,.61);snowflake(...gem,r,ice,t*3);
        for(let i=0;i<4;i++){const k=TAU*i/4;spark(c,gem[0]+Math.cos(k)*r*1.3,gem[1]+Math.sin(k)*r*1.3,2,ice[2]);}
      }
      if(front&&during(.45,.81)){
        const link=phase(t,.45,.81);
        for(let i=0;i<3;i++){const v=(link*2+i/3)%1;spark(c,mix(hand[0],barrel[0],v),mix(hand[1],barrel[1],v),1.6*arc(v),ice[2]);}
      }
      if(front&&during(.54,.81)){
        const u=ease(phase(t,.54,.64)),r=window(.54,.81),dest=[last[0]+12,last[1]+12*slope];
        const tip=[mix(barrel[0],dest[0],u),mix(barrel[1],dest[1],u)];
        // The selected spell becomes a detached prism. It stays visible while the beam is sustained.
        const emitter=5+5*r;
        const [bx,by]=barrel;
        poly(c,[[bx,by-emitter],[bx+emitter*.66,by-2],[bx+3,by+emitter*.65],[bx-3,by+emitter*.65],[bx-emitter*.72,by-1]],ice[0]);
        poly(c,[[bx,by-emitter+2],[bx+emitter*.45,by-1],[bx,by+emitter*.42],[bx-emitter*.48,by-1]],ice[1]);
        line(c,[[bx,by-emitter+2],[bx-2,by],[bx,by+emitter*.42]],ice[2],2);
        spark(c,bx+2,by-1,3*r,ice[2]);
        ribbon(c,barrel,tip,ice,Math.max(1,Math.round(r*5)),2,3,t*19);
        for(let j=1;j<=6;j++){
          const v=j/7;if(v>u)continue;
          const x=mix(barrel[0],dest[0],v),y=mix(barrel[1],dest[1],v);
          petal(x,y,3*r,(j%2?1:-1)*(6+j%3)*r,ice,2);
        }
      }
      if(front&&during(.72,.96)){const u=phase(t,.72,.96);for(const key of ['primary','back']){const b=actors[key];snowflake(b.x,b.y-13-u*8,(1-u)*7,ice,1.2*u);}}
      break;
    }
  }
}
