/* Special stages use a normalized playfield and a separate, pausable real-time clock. */
(() => {
  'use strict';
  const STAGES = [
    { id:'jester', name:'小丑炸弹客', subtitle:'马戏团的第一场恶作剧', tag:'入门', duration:60, hp:48, interval:2.7, volley:1, teleport:4.2, penalty:5, color:'#e9ae82', reward:90, packs:[3,1,0], description:'四角闪现，单枚投弹。先拆弹，再找机会划开小丑卡包。' },
    { id:'twins', name:'双生扑克', subtitle:'一次丢出两份麻烦', tag:'进阶', duration:75, hp:240, interval:3, volley:2, teleport:3.6, penalty:5, color:'#b8c9eb', reward:360, packs:[0,3,1], description:'双弹扇形散射，移动更频繁。每一枚漏弹都单独扣时。' },
    { id:'king', name:'午夜小丑王', subtitle:'半血之后，才是正式开演', tag:'压轴', duration:90, hp:1200, interval:2.6, volley:2, teleport:3.1, penalty:5, color:'#edc87c', reward:1200, packs:[0,2,4], description:'半血后狂暴：三连投弹、闪现加快。留好能量迎接最后一幕。' }
  ];
  const CORNERS = [{x:.16,y:.37},{x:.84,y:.37},{x:.16,y:.76},{x:.84,y:.76}];
  const cleanRandom = random => Math.min(.999999,Math.max(0,Number(random())||0));
  function create(id, random=Math.random) {
    const stage=STAGES.find(s=>s.id===id);if(!stage)return null;
    const corner=Math.floor(cleanRandom(random)*4);
    return {id,stage,remaining:stage.duration,hp:stage.hp,maxHp:stage.hp,age:0,corner,position:{...CORNERS[corner]},warning:.75,teleportIn:stage.teleport,bombIn:1.5,bombs:[],nextBomb:0,disarmed:0,escaped:0,hits:0,lastHit:-10,insideBoss:false,flash:0,penaltyFlash:0,rage:false,finished:false,outcome:null,settled:false};
  }
  function throwBombs(run,random) {
    const count=run.stage.volley+(run.rage?1:0),left=run.position.x<.5,upper=run.position.y<.5;
    for(let i=0;i<count;i++) {
      const spread=(i-(count-1)/2)*.065;
      run.bombs.push({id:run.nextBomb++,x:run.position.x,y:run.position.y+.025,vx:(left?1:-1)*(.10+cleanRandom(random)*.045)+spread,vy:(upper?-.18:-.55)-cleanRandom(random)*.035,gravity:.35,rx:.028,ry:.043,age:0,dead:false});
    }
  }
  function finish(run,outcome) {
    if(run.finished)return false;run.finished=true;run.outcome=outcome;run.bombs=[];return true;
  }
  function step(run,seconds,random=Math.random) {
    if(!run||run.finished||!Number.isFinite(seconds)||seconds<=0)return;
    // Substeps preserve trajectories and the number of throw events even at a low frame rate.
    let left=seconds;
    while(left>1e-8&&!run.finished) {
      const dt=Math.min(.025,left);left-=dt;run.age+=dt;run.remaining=Math.max(0,run.remaining-dt);
      run.warning=Math.max(0,run.warning-dt);run.flash=Math.max(0,run.flash-dt);run.penaltyFlash=Math.max(0,run.penaltyFlash-dt);
      if(run.remaining<=1e-8){run.remaining=0;finish(run,'lost');break;}
      run.rage=run.id==='king'&&run.hp<=run.maxHp*.5;
      const movement=run.effects?.frozen>0?0:run.effects?.slow>0?1-(run.effects.slowStrength??.5):1;
      run.teleportIn-=dt*movement;
      if(run.teleportIn<=0) {
        run.corner=(run.corner+1+Math.floor(cleanRandom(random)*3))%4;run.position={...CORNERS[run.corner]};run.warning=.65;run.insideBoss=false;
        run.teleportIn=run.stage.teleport*(run.rage?.78:1);
      }
      run.bombIn-=dt;
      if(run.bombIn<=0&&run.warning<=0) {throwBombs(run,random);run.bombIn=run.stage.interval*(run.rage?.72:1);}
      for(const bomb of run.bombs) {
        if(bomb.dead)continue;
        bomb.age+=dt;bomb.x+=bomb.vx*dt;bomb.y+=bomb.vy*dt+.5*bomb.gravity*dt*dt;bomb.vy+=bomb.gravity*dt;
        if(bomb.x < -bomb.rx || bomb.x > 1+bomb.rx || bomb.y > 1+bomb.ry || bomb.y < -bomb.ry) {
          bomb.dead=true;run.escaped++;run.remaining=Math.max(0,run.remaining-run.stage.penalty);run.penaltyFlash=.65;
          if(run.remaining<=0){finish(run,'lost');break;}
        }
      }
      run.bombs=run.bombs.filter(b=>!b.dead);
    }
  }
  function segmentEllipse(a,b,c,rx,ry) {
    const ax=(a.x-c.x)/rx,ay=(a.y-c.y)/ry,dx=(b.x-a.x)/rx,dy=(b.y-a.y)/ry;
    const length=dx*dx+dy*dy,t=length>0?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/length)):0;
    return Math.hypot(ax+dx*t,ay+dy*t)<=1;
  }
  function containsBoss(run,p) {return Math.abs(p.x-run.position.x)<=.078&&Math.abs(p.y-run.position.y)<=.135;}
  function segmentBox(a,b,c,margin={x:0,y:0}) {
    let near=0,far=1;
    for(const [start,delta,center,extent] of [[a.x,b.x-a.x,c.x,.078+margin.x],[a.y,b.y-a.y,c.y,.135+margin.y]]) {
      if(Math.abs(delta)<1e-9){if(Math.abs(start-center)>extent)return false;}
      else{let t1=(center-extent-start)/delta,t2=(center+extent-start)/delta;if(t1>t2)[t1,t2]=[t2,t1];near=Math.max(near,t1);far=Math.min(far,t2);if(near>far)return false;}
    }
    return true;
  }
  function slice(run,a,b,damage,executeRatio=0,margin={x:0,y:0}) {
    const result={hit:false,disarmed:[],won:false};
    if(!run||run.finished||!Number.isFinite(damage)||damage<=0||![a.x,a.y,b.x,b.y].every(Number.isFinite)||Math.hypot(b.x-a.x,b.y-a.y)<=.004)return result;
    for(const bomb of run.bombs)if(!bomb.dead&&segmentEllipse(a,b,bomb,bomb.rx+.009+margin.x,bomb.ry+.009+margin.y)){bomb.dead=true;run.disarmed++;result.disarmed.push({...bomb});}
    run.bombs=run.bombs.filter(b=>!b.dead);
    if(run.warning<=0&&!run.insideBoss&&run.age-run.lastHit>.12&&segmentBox(a,b,run.position,margin)) {
      run.lastHit=run.age;run.hits++;run.flash=.14;run.hp=Math.max(0,run.hp-damage);result.hit=true;
      if(run.hp>0&&executeRatio>0&&run.hp/run.maxHp<=executeRatio)run.hp=0;
      if(run.hp<=0){result.won=finish(run,'won');}
    }
    run.insideBoss=containsBoss(run,b);return result;
  }
  function damage(run, amount, executeRatio=0) {
    if(!run||run.finished||run.warning>0||!Number.isFinite(amount)||amount<=0)return false;
    run.hp=Math.max(0,run.hp-amount);run.flash=.14;run.hits++;
    if(run.hp>0&&executeRatio>0&&run.hp/run.maxHp<=executeRatio)run.hp=0;
    if(run.hp<=0)finish(run,'won');
    return true;
  }
  function disarm(run,a,b,width=0) {
    if(!run||run.finished)return [];
    const found=[];
    for(const bomb of run.bombs)if(!bomb.dead&&segmentEllipse(a,b,bomb,bomb.rx+.009+width,bomb.ry+.009+width)){bomb.dead=true;run.disarmed++;found.push(bomb);}
    run.bombs=run.bombs.filter(b=>!b.dead);return found;
  }
  function reward(save,run) {
    if(!run||!run.finished||run.outcome!=='won'||run.settled)return null;
    run.settled=true;
    const old=save.bosses[run.id]||{wins:0,bestRemaining:0},factor=old.wins===0?1:.5;
    const coins=Math.round(run.stage.reward*factor*PackProgression.metrics(save).goldMultiplier),packs=run.stage.packs.map(n=>n?Math.max(1,Math.ceil(n*factor)):0);
    save.coins+=coins;save.totalCoins+=coins;PackProgression.recordRunGold(save,coins);
    const cards=[0,0,0,0,0,0],drops=[];
    packs.forEach((n,i)=>{PackProgression.openReward(save,i,n,Math.random,{grade:i+1,tier:save.tier}).cards.forEach((count,j)=>cards[j]+=count);if(save.lastLoadoutDrop?.loot)for(const row of save.lastLoadoutDrop.loot)drops.push({...row});});
    save.stats.collected+=packs.reduce((a,b)=>a+b,0);
    save.bosses[run.id]={wins:old.wins+1,bestRemaining:Math.max(old.bestRemaining,run.remaining)};
    return {coins,packs,cards,drops,first:old.wins===0};
  }
  globalThis.PackBoss={STAGES,CORNERS,create,step,slice,containsBoss,reward,damage,disarm};
})();
