// All collision and status decisions are resolved before playing the Nidorino pixelfx sheets.
const nidorinoArt=(()=>{
 const clamp=n=>Math.max(0,Math.min(1,n)),ramp=(p,a,b)=>clamp((p-a)/(b-a));
 const mix=(a,b,p)=>a+(b-a)*p,ease=t=>t*t*(3-2*t),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const living=actors=>['E','B','C'].map(k=>actors[k]).filter(v=>v&&v.hp>0);
 function sheet(api,name,t,x,y,sx=1,sy=1,slope=0){
  if(t<0||t>1)return;const img=api.image('move-art/nidorino-'+name+'.png');if(!img.naturalWidth)return;
  const layers=api.layers,w=116,h=88,cols=Math.round(img.naturalWidth/w),f=Math.round(t*25);
  layers.save();layers.translate(Math.round(x),Math.round(y));layers.transform(sx,slope,0,sy,0,0);
  layers.sprite(img,f%cols*w,Math.floor(f/cols)*h,w,h,-49,-51,w,h);layers.restore();
 }
 function layout(actors,plan){
  const {S,E,B}=actors;
  if(plan.branch===0&&plan.slot==='trait'){
   Object.assign(S,{x:100,y:107});Object.assign(E,{x:142,y:107});Object.assign(B,{x:169,y:81});
   actors.C={...E,key:'C',id:27,x:201,y:118};
  }else if(plan.branch===0&&plan.slot==='skill'){
   Object.assign(S,{x:72,y:105});Object.assign(E,{x:151,y:105});actors.B={...E,key:'B',id:16,x:175,y:106};
  }else if(plan.branch===1&&plan.slot==='trait'){
   Object.assign(S,{x:126,y:109});Object.assign(E,{x:155,y:97});Object.assign(B,{id:E.id,x:160,y:121});
  }else if(plan.branch===1&&plan.slot==='skill'){
   Object.assign(S,{x:72,y:100});Object.assign(E,{x:223,y:105});Object.assign(B,{x:216,y:136});
  }else{Object.assign(S,{x:110,y:108});Object.assign(E,{x:146,y:106});}
  for(const a of Object.values(actors))a.cleanHud=true;
 }
 function hurt(b,p,at,n,live){
  if(p<at)return;b.hp=Math.max(0,b.hp-n);if(live&&p<at+.10)b.hit=ramp(p,at,at+.10);
 }
 function pose(a,f){a.frame=f;a.spriteOffsetX=-a.face*moveAnchors[a.id][1][f][4];}
 function edge(dir,b){return [dir>0?b.bounds[0]+1:b.bounds[2]-1,b.body[1]];}
 function poison(b){if(!b.poisonImmune&&b.canPoison!==false)b.nidoPoison=true;}
 function second(actors,a,b){
  const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy);if(!l)return;
  return living(actors).filter(c=>{
   if(c===b||dist(c,b)>35)return false;
   const x=c.x-b.x,y=c.y-b.y;
   return (x*dx+y*dy)/l>0&&Math.abs(x*dy-y*dx)/l<=9;
  }).sort((c,d)=>dist(c,b)-dist(d,b))[0];
 }
 function horn(actors,a,b,p,live,fx,api,route){
  if(!b||b.hp<=0||dist(a,b)>(route===0?85:70))return;
  const extra=route===0?second(actors,a,b):null,venom=route===1&&b.nidoPoison;
  const dir=Math.sign(b.x-a.x)||a.face,at=.47,u=ease(ramp(p,.08,.42))*(1-ease(ramp(p,.66,.91)));
  const travel=Math.hypot(b.x-dir*19-a.x,b.y-a.y);
  a.face=dir;a.x=mix(a.x,b.x-dir*19,u);a.y=mix(a.y,b.y,u);
  hurt(b,p,at,14,live);if(extra)hurt(extra,p,.56,8,live);
  if(venom)hurt(b,p,.60,6,live);
  let proc=false;
  if(route===1&&p>=at){
   // The atlas gives no percentage. The replay seed exhibits both outcomes on real hits.
   a.nidoVenomSeed=((a.nidoVenomSeed??33)*16807)%2147483647;
   if(a.nidoVenomSeed%100<30&&b.hp>0){poison(b);proc=Boolean(b.nidoPoison);}
  }
  if(!live)return;
  if(u>0&&u<1)a.walk=travel*u;
  else pose(a,p<.42?48:p<.69?51:57);
  fx.push(()=>{
   const [x,y]=edge(dir,b);
   if(p>.32&&p<.65)sheet(api,'thrust',ramp(p,.32,.65),x,y,dir);
   if(p>=at&&p<at+.20)sheet(api,'hit',ramp(p,at,at+.20),x,y,dir);
   if(extra&&p>.46&&p<.76){
    const [tx,ty]=edge(dir,extra),sx=b.body[0],sy=b.body[1];
    sheet(api,'line',ramp(p,.46,.71),sx,sy,(tx-sx)/32,1,(ty-sy)/32);
    if(p>=.56)sheet(api,'hit',ramp(p,.56,.76),tx,ty,dir*.68,.68);
   }
   if((venom||proc)&&p>.39&&p<.69)sheet(api,'venom',ramp(p,.39,.69),...a.head);
   if((venom||proc)&&p>=.56&&p<.82)sheet(api,'dose',ramp(p,.56,.82),x,y,dir);
  });
 }
 function charge(actors,a,p,live,fx,api){
  const dir=a.face;
  const b=living(actors).filter(b=>(b.x-a.x)*dir>0&&Math.abs(b.y-a.y)<=12&&dist(a,b)<=120).sort((b,c)=>(b.x-c.x)*dir)[0];
  if(!b)return;
  const u=ease(ramp(p,.12,.66)),travel=b.x-dir*22-a.x;
  a.x+=travel*u;
  if(live){
   if(u>0&&u<1)a.walk=Math.abs(travel)*u;
   else pose(a,u===0?48:p<.73?50:56);
   if(p>.15&&p<.75)fx.push(()=>sheet(api,'trail',ramp(p,.15,.75),...a.body,dir));}
 }
 function plant(a,p,live,fx,api){
  // The preselected patch lies on the passing enemy's route, inside the atlas's 100-unit cast range.
  const center={x:a.x+a.face*86,y:a.y-1};
  if(p>=.56)a.nidoField={...center,growth:ramp(p,.56,1)};
  if(live){pose(a,p<.15?0:p<.27?25:26);
   if(p>=.23&&p<.57)fx.push(()=>{const u=ramp(p,.23,.57),[x,y]=a.head;sheet(api,'cast',u,mix(x,center.x,u),mix(y,center.y,u)-14*Math.sin(Math.PI*u),a.face);});}
 }
 function cross(a,field,p,live,fx,api){
  const x0=a.x,y0=a.y,length=92;
  a.x-=length*p;a.face=-1;if(live)a.walk=length*p;
  if(!field||a.hp<=0)return;
  const off=Math.abs(y0-field.y);if(off>35)return;
  const half=Math.sqrt(35*35-off*off);
  if(x0<field.x-half)return;
  const touch=(x0-field.x-half)/length;
  if(touch>1||p<touch)return;
  poison(a);
  if(live&&a.nidoPoison&&p<Math.max(0,touch)+.23)fx.push(()=>sheet(api,'dose',ramp(p,Math.max(0,touch),Math.max(0,touch)+.23),a.x,a.y-2,.72,.72));
 }
 function apply(actors,event,p,live,fx,plan,beatMs,api){
  if(plan.mon.id!==33)return false;
  const {from,to,word}=event,a=actors[from],b=actors[to];
  if(word==='列后'){a.y=mix(a.y,actors.E.y,ease(p));if(live)a.walk=26*p;return true;}
  if(word==='长角'){horn(actors,a,b,p,live,fx,api,0);return true;}
  if(word==='@预置中毒'){poison(a);return true;}
  if(word==='毒角'){horn(actors,a,b,p,live,fx,api,1);return true;}
  if(word==='冲刺'){charge(actors,a,p,live,fx,api);return true;}
  if(word==='@止于正面')return true;
  if(word==='布毒菱'){plant(a,p,live,fx,api);return true;}
  if(word==='经过菱阵'||word==='绕过菱阵'){cross(a,actors.S.nidoField,p,live,fx,api);return true;}
  if(word==='毒发'){
   if(a.nidoPoison&&a.hp>0){const hp=a.hp;hurt(a,p,.45,5,live);if(a.hp<hp)a.poisonTickAt=a.beatStart+.45*beatMs;}
   return true;
  }
  return false;
 }
 function floor(actors,time,api){
  const f=actors.S.nidoField;if(!f)return;
  sheet(api,f.growth<1?'plant':'field',f.growth<1?f.growth:(time%1100)/1100,f.x,f.y);
 }
 function status(actors,time,api){
 }
 return {layout,apply,floor,status};
})();
