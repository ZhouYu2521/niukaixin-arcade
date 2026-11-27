// Basic strikes use the PMD contact cel and its measured opaque head/hand edge.
const babyContactArt=(()=>{
  const modes=new Map([
    [10,'bump'],[74,'bump'],[90,'bump'],[13,'venom'],[23,'venom'],
    [19,'speed'],[133,'speed'],[21,'pierce'],[32,'pierce'],[84,'pierce'],[118,'pierce'],
    [27,'claw'],[29,'claw'],[46,'claw'],[50,'claw'],[52,'claw'],[56,'claw'],[140,'claw'],
    [95,'stone'],[41,'fright'],[66,'crush'],[98,'pincer'],[104,'bone'],[83,'slash'],[111,'pierce'],
  ]);
  // Opaque near edges on the shared strike row of the attack cel and Rattata's idle cel.
  // Each entry stores forward reach, target reach and height relative to their common ground.
  const contactRows=new Map([[95,[34,10,-7]],[41,[12,6,-12]],[66,[8,11,-8]],[98,[11,11,-8]],[104,[20,11,-8]],[10,[22,11,-8]],[13,[21,9,-4]],[19,[14,10,-9]],[21,[11,11,-8]],[23,[15,11,-8]],[27,[11,11,-8]],[29,[12,11,-8]],[32,[14,11,-8]],[46,[3,9,-4]],[50,[17,11,-8]],[52,[9,10,-9]],[56,[9,11,-8]],[74,[7,11,-8]],[83,[8,11,-8]],[84,[20,10,-7]],[90,[13,7,-11]],[111,[18,11,-8]],[118,[15,11,-8]],[133,[16,11,-8]],[140,[18,11,-8]]]);
  function layout(actors,plan){
    if(!plan.mon.baby||plan.slot!=='basic'||!modes.has(plan.mon.id))return;
    const {S,E}=actors;
    const [reach,targetReach]=contactRows.get(S.id);
    const dir=Math.sign(E.x-S.x)||1;
    const gap=Math.max(Math.abs(E.x-S.x),reach+targetReach+18);
    S.x=E.x-dir*gap;
    S.y=E.y;
  }
  function paint(api,mode,p,x,y,dir){
    const im=api.image('move-art/touch-'+mode+'.png');
    if(!im.naturalWidth)return;
    const f=Math.min(25,Math.max(0,Math.round(p*25))),layers=api.layers;
    layers.save();layers.translate(Math.round(x),Math.round(y));layers.scale(dir,1);
    layers.sprite(im,f%5*48,Math.floor(f/5)*40,48,40,-24,-23,48,40);layers.restore();
  }
  function apply(actors,event,p,live,fx,plan,api){
    const mode=modes.get(plan.mon.id);
    if(!mode||!plan.mon.baby||plan.slot!=='basic')return false;
    const a=actors[event.from];
    if(event.word==='@中毒'){
      a.contactVenom=true;return true;
    }
    if(event.word==='@畏缩'){
      if(live){a.frame=16;a.flinchTime=.52+.48*p;}
      return true;
    }
    if(event.word==='@防御下降'){a.armorCracked=true;return true;}
    if(!event.to)return false;
    const b=actors[event.to],dir=Math.sign(b.x-a.x)||1;
    a.cleanHud=b.cleanHud=true;a.face=dir;
    const [reach,targetReach,height]=contactRows.get(a.id);
    const destX=b.x-dir*(reach+targetReach);
    const fast=mode==='speed'||mode==='fright';
    const step=api.ramp(p,fast?.27:.02,fast?.57:.39);
    const dx=destX-a.x;
    a.x+=dx*step;
    if(p>=.61)b.hp=Math.max(0,b.hp-(event.n??14)*(b.armorCracked?1.5:1));
    if(!live)return true;
    if((mode==='fright'||mode==='bone')&&p>=.61){
      b.frame=16;b.flinchTime=.52*api.ramp(p,.61,1);
    }
    if(step>0&&step<1&&dx!==0)a.walk=Math.abs(dx)*step;
    else if(mode==='stone'){
      const turn=p<.61?4*api.ramp(p,.31,.61):4+4*api.ramp(p,.65,.94);
      a.onixSwing=Math.round(turn);
    }else a.frame=api.cel(a,p,.61,false);
    if(fast&&p>.26&&p<.60)fx.push(()=>paint(api,'speed',api.ramp(p,.26,.60),...a.body,dir));
    if(p>=.61&&p<.87){
      b.hit=api.ramp(p,.61,.87);
      fx.push(()=>paint(api,mode==='speed'?'bump':mode,api.ramp(p,.61,.87),
        b.spriteX-dir*targetReach,b.y+height,dir));
    }
    return true;
  }
  function status(actor,time,api){
    if(actor.armorCracked)paint(api,'weaken',time%680/680,actor.body[0],actor.body[1]+4,actor.face);
    if(actor.flinchTime!==undefined)paint(api,'flinch',actor.flinchTime,actor.body[0],actor.bounds[1],actor.face);
  }
  return {layout,apply,status};
})();
