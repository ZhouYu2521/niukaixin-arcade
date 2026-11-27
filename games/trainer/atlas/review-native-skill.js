// 只取原图鉴专招中与当前这一拍相符的图层。每段的中点对应分镜已经安排的结算时刻。
const reviewNativeSkill = (() => {
  const clips = {
    '2b':  {种子: [.16,.40,.429]},
    '15a': {尾针刺: [.19,.50,.56]},
    '20a': {门牙: [.40,.49,.64]},
    '24a': {瞪眼: [.23,.50,.66]},
    '28a': {破土爪: [.35,.45,.70]},
    '47a': {眠粉: [.19,.48,.68]},
    '99b': {重钳: [.31,.50,.76]},
    '105a': {飞返: [.19,.55,.89]},
    '106a': {飞膝: [.15,.49,.69]},
    '117b': {烟幕: [.14,.44,.97]},
    '124a': {扑吻: [.05,.51,.84]},
    '143a': {治疗: [.34,.47,.75]},
  };

  function draw(layers,plan,event,actors,progress,hit,ready,layer) {
    if(plan.slot!=='skill'||!event.to)return false;
    const key=plan.aim.key;
    if(key==='9b'&&event.word==='贯穿双炮'){
      // 两条分镜只结算各自的受击者，一对水柱在同一条射线上只绘制一次。
      if(event.to!=='B')return true;
      const self=actors.S,far=actors.B,near=actors.E;
      const dx=far.body[0]-self.hand[0],dy=far.body[1]-self.hand[1];
      const endX=far.body[0]+14,endY=far.body[1]+14*dy/(dx||1);
      const ratio=Math.max(0,Math.min(1,(near.body[0]-self.hand[0])/(endX-self.hand[0]||1)));
      const inverseEase=v=>.5-Math.sin(Math.asin(1-2*v)/3);
      const arrival=f=>f<.55?.33+.11*inverseEase(f/.55):.44+.09*inverseEase((f-.55)/.45);
      const first=arrival(ratio), second=arrival(Math.max(.55,Math.min(1,dx/(endX-self.hand[0]||1))));
      const t=progress<.51?.095+(first-.095)*progress/.51:progress<hit
        ?first+(second-first)*(progress-.51)/(hit-.51)
        :second+(.945-second)*(progress-hit)/(1-hit);
      const poses={self,primary:near,back:far,side:far,hydroEnds:[[endX,endY-3],[endX,endY+3]]};
      layers.save();
      for(const pass of layer?[layer]:['back','front'])layers.film({slot:'skill',id:9},kantoKits[9].skill,t,pass,poses,ready);
      layers.restore();
      return true;
    }
    if((key==='26b'||(key==='132a'&&actors.S.id===26))&&['雷击','电弧'].includes(event.word)){
      const jump=event.word==='电弧',caster=actors[event.from],target=actors[event.to];
      const from=jump?caster.body:caster.head,oldHit=jump?.57:.44,start=jump?.492:.054,end=oldHit+(jump?.14:.20);
      const t=progress<hit?start+(oldHit-start)*progress/hit:oldHit+(end-oldHit)*(progress-hit)/(1-hit);
      layers.save();
      for(const pass of layer?[layer]:['back','front'])layers.film({slot:'skill',id:26},kantoKits[26].skill,t,pass,{self:caster,primary:target,back:target,side:target},ready);
      layers.restore();
      return true;
    }
    if(event.from!=='S')return false;
    const clip=clips[plan.aim.key]?.[event.word];
    if(!clip)return false;
    if(layer==='back')return true;
    const self=actors.S,target=actors[event.to],id=plan.mon.id;
    const [start,contact,end]=clip;
    const time=progress<=hit
      ? start+(contact-start)*progress/hit
      : contact+(end-contact)*(progress-hit)/(1-hit);
    // 飞返以本拍真实目标为折返点，单体凝视的两道目光也收在同一目标身上。
    const poses={self,primary:target,side:target,back:target,ally:target,ally2:target,
      boomerangTargets:[target],boomerangEnd:target.body};
    const score={slot:'skill',id,targets:['primary']};
    layers.save();
    layers.film(score,kantoKits[id].skill,time,'front',poses,ready);
    layers.restore();
    return true;
  }
  return {draw};
})();
