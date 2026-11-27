const babyFieldArt=(()=>{
  const basicLickTips=[[2,5],[-1,4],[3,5],[9,4],[20,2],[38,-4],[38,-3],[38,-4],[38,-3],[15,2]];
  const shots=new Map([[81,'arc'],[100,'arc'],[86,'ice'],[60,'stream'],[92,'spectral'],[108,'lick'],[72,'needle'],[88,'sludge'],[109,'smog'],[48,'gaze'],[96,'gaze'],[63,'gaze'],[137,'digital'],[16,'gust'],[147,'twister']]);
  const hitTimes={lick:.53,spectral:.53,arc:.42,ice:.52,stream:.58,gaze:.58,heavy:.58,digital:.58,gust:.61,twister:.61,needle:.49,sludge:.60,smog:.61};
  function layout(actors,plan){
    if(plan.mon.baby&&(plan.mon.id===92||plan.mon.id===108)){
      actors.E.x=actors.S.x+(plan.mon.id===108?78:58);
      actors.E.y=actors.S.y;
    }
  }
  function sheet(api,kind,p,origin,target){
    const image=api.image('move-art/field-'+kind+'.png');
    if(!image.naturalWidth)return;
    const frame=Math.round(25*p),layers=api.layers;
    layers.save();
    layers.translate(Math.round(origin[0]),Math.round(origin[1]));
    if(target)layers.transform((target[0]-origin[0])/96,(target[1]-origin[1])/96,0,1,0,0);
    layers.sprite(image,frame%4*124,Math.floor(frame/4)*48,124,48,-12,-25,124,48);
    layers.restore();
  }
  function apply(actors,event,p,live,fx,plan,api){
    const kind=plan.mon.id===63&&event.n>14?'heavy':shots.get(plan.mon.id);
    if(!kind||!plan.mon.baby||plan.slot!=='basic')return false;
    const a=actors[event.from],b=actors[event.to];
    a.cleanHud=true;
    if(event.word==='@速度降一级'){a.bubbleSlow=true;return true;}
    if(event.word==='巡行'||event.word==='缓行'){
      const distance=(a.bubbleSlow?10:18)*api.ramp(p,.08,.93);
      a.x+=a.face*distance;
      if(live)a.walk=distance;
      return true;
    }
    if(event.word==='@中毒'){a.contactVenom=true;return true;}
    if(event.word==='@混乱'){a.waveConfusion=true;return true;}
    if(event.word==='@麻痹'){a.shotShock=true;return true;}
    if(!b)return false;
    b.cleanHud=true;
    const electric=kind==='arc',wind=kind==='gust'||kind==='twister';
    const psychic=['gaze','heavy','digital'].includes(kind);
    const hit=hitTimes[kind];
    if(p>=hit)b.hp=Math.max(0,b.hp-(event.n??14));
    if(live){
      a.face=Math.sign(b.x-a.x)||1;
      a.frame=api.cel(a,p,wind?.20:electric?.30:.25,false);
      if(kind==='lick'||kind==='spectral'){
        const clip=moveAnchors[a.id][3];
        const contact=a.id===108?clip[0]+4:clip[0]+6;
        a.frame=p<.23?api.cel(a,p,.23,false):p<=.87?contact:Math.round(contact+(clip[0]-contact)*api.ramp(p,.87,1));
      }
      if(p>=hit&&p<hit+.16)b.hit=api.ramp(p,hit,hit+.16);
      fx.push(()=>{
        let port=psychic?a.head:[a.face>0?a.bounds[2]-1:a.bounds[0]+1,a.head[1]];
        if(kind==='lick'){
          const [,geo,,clip]=moveAnchors[a.id],tip=basicLickTips[a.frame-clip[0]]||basicLickTips[0];
          port=[a.spriteX+tip[0]*a.face,a.y-geo[a.frame][3]+tip[1]];
        }else if(kind==='spectral')port=[a.head[0]+a.face,a.head[1]-1];
        sheet(api,kind,p,port,[a.face>0?b.bounds[0]+2:b.bounds[2]-2,b.body[1]]);
      });
    }
    return true;
  }
  function status(a,time,api){
    if(a.waveConfusion)sheet(api,'confuse',time%760/760,[a.body[0],a.bounds[1]-3]);
    if(a.shotShock)sheet(api,'shock',(time%520)/520,a.body);
    if(a.bubbleSlow)sheet(api,'slow',(time%820)/820,[a.spriteX,a.y]);
  }
  return {layout,apply,status,drawSheet:sheet};
})();
