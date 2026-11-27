// 原图鉴普攻在分镜中的绘制接口。受击、索敌与多段次数沿用调用方的分镜。
const reviewNativeBasic=(()=>{
  // 每个坐标均落在该 PMD 出手帧的有色像素上。依次为背芽、叶柄、蓝藤结。
  const vinePorts={
    1:[[-5,-6],[-6,-6],[-7,-6],[-5,-9],[-1,-10],[5,-10],[12,-8],[12,-7],[12,-8],[12,-7],[1,-6]],
    2:[[6,-6],[5,-7],[6,-6],[5,-7],[6,-6],[6,-6]],
    3:[[13,-5],[12,-7],[13,-5],[12,-7],[13,-5],[13,-5]],
    69:[[-1,-2],[-2,-2],[0,0],[4,-2],[13,0],[23,-2],[23,-1],[23,-2],[23,-1],[6,-2]],
    70:[[-7,1],[-4,0],[-6,1],[-7,0],[-6,-1],[-2,-1],[3,-1],[3,-2],[3,-1],[3,-2],[3,-1],[1,0]],
    114:[[7,-6],[6,-6],[5,-6],[8,-9],[12,-11],[18,-11],[25,-5],[25,-4],[25,-5],[25,-4],[13,-6]]
  };
  const vine=kantoKits[1].basic, tongue=kantoKits[108].basic;
  const heavy={...vine,vineStyle:'heavy'}, thorn={...vine,vineStyle:'thorn'};
  // 仅替换对应击打事件。附加状态、左右肢、追踪、额外目标等仍有各自分镜。
  const contacts={
    '抓':'抓','啄':'啄','咬住':'咬击','虫咬':'虫咬','火焰牙':'火牙','空手劈':'劈掌',
    '居合劈':'居合斩','角撞':'角顶','夹住':'钳击','拍击':'拍击','撞击':'撞击'
  };
  const shots={
    '水枪':'水枪','毒针':'毒针','落石':'岩弹','飞叶快刀':'旋叶','高速星星':'星屑',
    '冰砾':'冰砾','污泥攻击':'毒液','电击':'电击','起风':'翼风','空气利刃':'风刃',
    '念力':'念波','幻象光线':'念束'
  };
  function match(mon,branch,slot,word,from,to){
    if(from!=='S'||!['E','B','C'].includes(to))return null;
    if(word==='藤鞭'&&vinePorts[mon.id])return vine;
    if(slot!=='basic')return null;
    if(word==='长鞭'&&mon.id===3)return heavy;
    if(word==='藤刺'&&mon.id===70)return thorn;
    if(word==='舌舔'&&[92,93,108].includes(mon.id))return tongue;
    const title=mon.baby?mon.basic.name:mon.routes[branch][3][0], original=kantoKits[mon.id]?.basic;
    if(title==='飞叶快刀'&&word==='旋叶')return kantoKits[2].basic;
    if(title!==original?.name)return null;
    const words=original.rangeMode==='projectile'?shots:contacts;
    return words[title]===word?original:null;
  }

  function targetEdge(actor,dir){
    const [size,geometry,,clip]=moveAnchors[actor.id], frame=actor.frame, g=geometry[frame];
    const shake=actor.hit===undefined?0:Math.round(2*Math.sin(actor.hit*13));
    const x=actor.spriteX+shake, y=actor.body[1]-g[5], face=actor.face;
    const world=(u,v)=>[x+(face<0?-u-1:u),y+v];
    const rim=clip[5]?.[frame];
    const row=rim?.[1]??g[5];
    const sign=dir*face;
    return world(rim&&sign<0?rim[0]:sign>0?g[0]:g[2]-1,row);
  }
  function draw(layers,native,a,b,p,hit,beatMs,image,ready){
    const dir=a.face||1, mapX=x=>dir<0?-x-1:x;
    const [,g,,clip]=moveAnchors[a.id], cel=g[a.frame];
    const selfX=dir<0?-a.spriteX:a.spriteX, baseY=a.body[1]-cel[5];
    const mapped=point=>[mapX(point[0]),point[1]];
    const port=vinePorts[a.id]?.[a.frame-clip[0]];
    const root=port?[selfX+port[0],baseY+port[1]]:mapped(a.head);
    const edge=mapped(targetEdge(b,dir));
    const timing={duration:beatMs,contacts:[hit],releases:[.31],clip:[clip[0]]};
    layers.save();
    try{
      if(dir<0)layers.scale(-1,1);
      if(native===vine||native===heavy||native===thorn||native===tongue){
        // Frame geometry belongs to the selected move. The PMD emitter belongs to its current user.
        const part=native===heavy?['venus-liana',152,92,4,66,57,66]:
          native===thorn?['weepinbell-thrust',140,112,5,28,56,72]:
          native===tongue&&a.id===93?['haunter-tongue',120,72,4,24,42,78]:
          native===tongue?['field-lick',124,48,4,12,25,96]:
          [a.id===1?'bulbasaur-whip':'bulb-vine',88,48,4,12,32,56];
        const [name,width,height,columns,pivotX,pivotY,reach]=part;
        const origin=native===tongue?mapped(a.head):root;
        const [x,y]=origin,frame=Math.round(p*25),source=image('move-art/'+name+'.png');
        layers.translate(x,y);
        layers.transform((edge[0]-x)/reach,(edge[1]-y)/reach,0,1,0,0);
        layers.sprite(source,frame%columns*width,Math.floor(frame/columns)*height,width,height,-pivotX,-pivotY,width,height);
      }else{
        const poses={self:a,primary:b,back:b,side:b,ally:a,ally2:a};
        const artId=native===kantoKits[2].basic?2:a.id;
        const score={id:artId,slot:'basic',rangeMode:native.rangeMode,timing};
        if(dir<0)layers.scale(-1,1);
        for(const pass of ['back','front'])layers.film(score,native,p,pass,poses,ready);
      }
    }finally{layers.restore();}
  }
  return {match,draw};
})();
