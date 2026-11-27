// 普攻只在身体和接触处着墨。坐标与图鉴的320×144像素舞台共用。
const basicLickTips=[[2,5],[-1,4],[3,5],[9,4],[20,2],[38,-4],[38,-3],[38,-4],[38,-3],[15,2]];

function drawBasicContact(c,s,e,t,a){
  const mode=e.rangeMode;
  if(mode!=='reach' && mode!=='body' && mode!=='dash')return;
  const duration=s.timing.duration||900;
  const times=s.timing.contacts||[s.timing.contact];
  const {self,primary}=a;
  const [left,top,right,bottom]=self.bounds;
  const body=self.body,head=self.head;
  const near=primary.strikeEdge || [primary.bounds[0]+1,Math.round(primary.body[1])];
  const move=e.name;
  const plant=move==='藤鞭',tongue=move==='舌舔',wrap=move==='缠绕';

  function stamp(x,y,width,color){
    const w=Math.max(1,Math.round(width));
    c.fillStyle=color;
    c.fillRect(Math.round(x-w*.5+.5),Math.round(y-w*.5+.5),w,w);
  }
  function line(a,b,width,color){
    const dx=b[0]-a[0],dy=b[1]-a[1],count=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
    for(let i=0;i<=count;i++){const u=i/count;stamp(a[0]+dx*u,a[1]+dy*u,width,color);}
  }
  function cubic(p,b,q,end,widths,palette){
    const n=30,points=[];
    for(let i=0;i<=n;i++){
      const u=i/n,v=1-u;
      points.push([p[0]*v*v*v+3*b[0]*v*v*u+3*q[0]*v*u*u+end[0]*u*u*u,
        p[1]*v*v*v+3*b[1]*v*v*u+3*q[1]*v*u*u+end[1]*u*u*u]);
    }
    for(let pass=0;pass<2;pass++){
      for(let i=1;i<=n;i++){
        const u=i/n,w=widths[0]+(widths[1]-widths[0])*u;
        if(pass && w<2.15)continue;
        line(points[i-1],points[i],pass?Math.max(1,w-2):w,palette[pass]);
      }
    }
    if(palette[2]){
      for(const [lo,hi] of [[2,7],[12,19]]){
        for(let i=lo;i<=hi;i++)line([points[i-1][0],points[i-1][1]-1],[points[i][0],points[i][1]-1],1,palette[2]);
      }
    }
  }
  for(const time of times){
    const ms=(t-time)*duration;
    if(plant||tongue||wrap){
      const lead=plant?184:tongue?110:145,hold=plant?15:22,returnMs=plant?143:110;
      if(ms<=-lead||ms>=hold+returnMs)continue;
      const outward=ms<0,progress=outward?(ms+lead)/lead:1-Math.max(0,ms-hold)/returnMs;
      const extension=Math.sin(Math.max(0,progress)*Math.PI/2);
      if(extension<.035)continue;
      let root,palette,widths,end,b,q;
      if(plant){
        // 妙蛙一系从背部伸藤，妙蛙草和妙蛙花以朝向对手的叶片为根部。
        root=s.id===1?[body[0]-4,top+5]:[body[0]+1,body[1]+2];
        const lifted=self.frame===43 || self.frame===45;
        if(s.id===2)root=[self.spriteX+(lifted?4:6),self.y-7-(lifted?8:6)];
        if(s.id===3)root=[self.spriteX+(lifted?11:13),self.y-7-6];
        if(self.vineRoot)root=self.vineRoot;
        // 喇叭芽从茎的叶柄处甩出，蔓藤怪保留蓝藤。
        palette=s.id===114?['#273955','#6889b8','#a2bcdf']:
          s.id<=3?['#254835','#a9d576','#daec9d']:['#384b29','#abbe65','#e6dc8e'];
        widths=s.vineStyle==='heavy'?[6,2.6]:s.vineStyle==='thorn'?[3.5,1.4]:[4.6,2.1];
        const dx=near[0]-root[0],dy=near[1]-root[1];
        const coil=Math.sin(progress*Math.PI),bend=outward?-1:1;
        end=[root[0]+dx*extension,root[1]+dy*extension-coil*(outward?18:7)];
        b=[root[0]-7*coil+3*extension,root[1]-extension*(s.id<=3?16:10)-6*coil];
        q=[root[0]+dx*extension*.63,root[1]+dy*.4*extension+bend*coil*19-6*extension];
        if(s.vineStyle==='thorn'){
          // 口呆花以叶柄蓄力、藤尖直刺，命中时把弧线拉直。
          b=[root[0]-6*coil,root[1]-8*coil];
          q=[root[0]+dx*extension*.78,end[1]-3*coil];
        }else if(s.vineStyle==='heavy'){
          b[1]-=9*extension;q[1]-=5*extension;
        }
      }else if(tongue){
        // 从大舌头原生下垂舌梢续上，鬼斯则从侧向张开的嘴角伸出。
        const lickitung=s.id===108;
        root=[head[0]+1,head[1]-1];
        if(lickitung){
          const tip=basicLickTips[self.frame-s.timing.clip?.[0]];
          root=tip?[(self.spriteX??self.x)+tip[0],self.y-7+tip[1]]:[right-(right-left)*.26,bottom-2];
        }
        palette=lickitung?['#ac465e','#ff94af']:['#84436a','#ee8ca6'];
        widths=lickitung?[4.5,3.0]:[3.5,2.5];
        const dx=near[0]-root[0],dy=near[1]-root[1];
        end=[root[0]+dx*extension,root[1]+dy*extension];
        b=[root[0]+dx*extension*.29,root[1]+(lickitung?4:2)*extension];
        q=[root[0]+dx*extension*.78,end[1]+(outward?3:6)*extension];
      }else{
        // 蔓藤怪从原有的绳结放出一截蓝藤，触及目标后勾紧再收。
        root=[right-3,body[1]+2];palette=['#273955','#6889b8'];widths=[3.1,1.8];
        const grip=ms>=0?Math.sin(Math.PI*Math.min(1,ms/(hold+returnMs))):0;
        end=[root[0]+(near[0]-root[0])*extension,root[1]+(near[1]-root[1])*extension-3*grip];
        b=[root[0]+3*extension,root[1]-9*extension];
        q=[end[0]+5*extension,end[1]+8*extension];
      }
      cubic(root,b,q,end,widths,palette);
    }
    if(ms<0||ms>56)continue;
    const f=ms/56,x=near[0],y=near[1],distance=1+f*2;
    if(['抓','金属爪','连斩','空手劈','出奇一击','燕返','劈开','居合劈'].includes(move)){
      for(let k=0;k<2;k++){
        const yy=y-3+k*3;
        line([x-2+distance,yy+1],[x+2,yy-2+f],1,move==='金属爪'?'#d3e9ed':'#e6d6a5');
      }
    }else if(['毒针','毒击','双针','啄','角撞','直冲钻'].includes(move)){
      const color=e.type==='毒'||move==='双针'?'#cf91c7':'#f1deb4';
      line([x-distance-3,y+1],[x+2,y-1],1,color);
      if(f<.6)stamp(x+3,y-2,1,'#fff4d2');
    }else if(['咬住','虫咬','剧毒牙','夹住','火焰牙'].includes(move)){
      const color=move==='火焰牙'?'#ffad63':move==='剧毒牙'?'#c792c0':'#e1c197';
      for(const sign of [-1,1])line([x-1,y+sign*(2+distance)],[x+1,y+sign*2],1,color);
    }else if(move==='重踏'||move==='扑击'||move==='摔打'){
      const radius=3+7*f;
      const ground=primary.groundY??primary.y;
      for(const sign of [-1,1])line([x+sign*2,ground],[x+sign*radius,ground-2],1,'#ccab75');
    }else if(!tongue&&!wrap){
      // 短促擦痕贴近受力边缘，身体、爪、喙与拳头均由原生精灵出手。
      const col=plant?'#cee69b':move==='蓄能焰袭'||move==='火焰轮'?'#ffd08e':move==='水流喷射'?'#b9e7ec':'#f1deb4';
      line([x+1,y-1],[x+2+distance,y-2-distance],1,col);
      if(f<.68)stamp(x+1+distance,y+2,1,col);
    }
  }
}
