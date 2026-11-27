// PMD actor frames and exported pixelfx sheets share the actual contact clock.
const charmeleonArt=(()=>{
  const clamp=n=>Math.max(0,Math.min(1,n));
  const phase=(t,start,end)=>clamp((t-start)/(end-start));
  const mix=(a,b,u)=>a+(b-a)*u;
  const tailPorts=[[-10,-9],[-13,-6],[-13,-7],[-10,-11],[-11,-9],[-13,-11],[-10,-5],[20,-1],[-13,-2],[-15,-2],[-16,-2],[-6,-9],[-13,-3],[-13,-2],[-13,-3],[-13,-2],[-17,-10],[-17,-10],[-18,-10],[-18,-10],[-14,-10],[33,-10],[30,-6],[12,0],[-11,-9],[5,8],[10,8],[0,-12],[7,-10],[7,-10],[9,-9],[9,-9],[-10,-9],[-13,-22],[-10,-31],[-13,-10],[-14,-10],[-5,-18],[10,-22],[24,-18],[33,-10],[30,-6],[12,0],[-6,-6],[-14,-10],[-11,-9],[-11,-11],[-13,-11],[-13,-12],[-13,-11],[-10,-5],[-2,-4],[20,-2],[20,-1],[20,-2],[20,-1],[20,-2],[20,-1],[5,-2],[-10,-9],[-7,-11],[-10,-9],[-8,-5]];
  function sheet(api,name,t,x,y,face=1,vertical=1){
    const im=api.image('move-art/charmeleon-'+name+'.png');
    if(!im.naturalWidth)return;
    const frame=Math.round(clamp(t)*25),layers=api.layers;
    layers.save();layers.translate(Math.round(x),Math.round(y));layers.scale(face,vertical);
    layers.sprite(im,frame%5*104,Math.floor(frame/5)*80,104,80,-52,-46,104,80);layers.restore();
  }
  function touch(b,dir){return [dir>0?b.bounds[0]+2:b.bounds[2]-2,b.body[1]];}
  function damage(b,n,p,live,hit){
    if(p<hit)return;
    b.hp=Math.max(0,b.hp-n);
    if(live&&p<hit+.18)b.hit=phase(p,hit,hit+.18);
  }
  function layout(actors,plan){
    if(plan.mon.id!==5)return;
    const {S,E,B,C}=actors;
    for(const a of Object.values(actors)){
      a.cleanHud=true;
      // The inherited layout uses descriptive marks for the aiming diagram.
      a.charBurn=!!a.mark&&!a.mark.startsWith('未')&&a.mark.includes('灼伤');
      a.mark='';
    }
    if(!plan.branch){
      S.charTail=true; // This route has 燃尾 in all three previews.
      Object.assign(S,{x:110,y:106});Object.assign(E,{x:150,y:106});
      return;
    }
    S.x=72;
    if(plan.slot==='skill'){
      Object.assign(E,{x:166,y:104});Object.assign(B,{x:194,y:100});
    }else{
      Object.assign(E,{x:134,y:109});Object.assign(B,{x:174,y:92});
      Object.assign(C,{x:230,y:98});
    }
  }
  function status(actors,time,api){
    const a=actors.S;if(a.id!==5)return;
    const cycle=(time%800)/800;
    for(const b of Object.values(actors)){
      if(!b.hidden&&b.charBurn&&b.body)sheet(api,'burn',cycle,b.body[0]+4*b.face,b.body[1]+4);
    }
    if(a.charTail&&a.hp<50){
      const port=tailPorts[a.frame],g=moveAnchors[5][1][a.frame];
      if(port)sheet(api,'tail',cycle,a.spriteX+port[0]*a.face,a.y-g[3]+port[1],a.face);
    }
  }
  function melee(a,b,word,n,p,live,fx,api){
    const dir=Math.sign(b.x-a.x)||1,reverse=word==='反快抓',punch=word==='火拳';
    const hit=reverse ? .49 : .56;
    const before=a.x,end=b.x-dir*(reverse?23:27);
    const approach=phase(p,.01,.26);
    a.face=dir;
    a.x=mix(before,end,approach);
    const flare=a.charTail&&a.hp<50;
    damage(b,(n??14)+(flare?6:0),p,live,hit);
    if(punch&&p>=hit)b.charBurn=true;
    if(!live)return;
    if(approach<1&&Math.abs(before-end)>4){a.walk=Math.abs(before-end)*approach;return;}
    const release=phase(p,hit-.13,hit);
    a.x+=dir*2*release*(1-phase(p,hit+.07,.86));
    a.frame=p<hit-.12?(reverse?8:45):p<hit+.08?(reverse?58:37):p<.84?36:0;
    fx.push(()=>{
      const [x,y]=touch(b,dir);
      if(punch){
        const contact=phase(p,hit-.14,hit),q=phase(p,.27,.78);
        if(p>=.27&&p<.78)
          sheet(api,'punch',q,mix(a.hand[0],x,contact),mix(a.hand[1],y,contact),dir);
      }else if(p>=hit-.07&&p< hit+.22){
        sheet(api,'claw',phase(p,hit-.07,hit+.22),x,y,dir,reverse?-1:1);
      }
      if(flare&&p>=hit-.22&&p<hit+.13){
        const q=phase(p,hit-.22,hit+.13),reach=phase(p,hit-.13,hit);
        sheet(api,'blaze-claw',q,mix(a.hand[0],x,reach),mix(a.hand[1],y,reach),dir,reverse?-1:1);
      }
      if(flare&&p>=hit&&p<hit+.36)sheet(api,'flare-contact',phase(p,hit,hit+.36),x,y,dir);
      else if(punch&&p>=hit&&p<hit+.28)sheet(api,'hit',phase(p,hit,hit+.28),x,y,dir);
    });
  }
  function ranged(a,b,actors,word,n,p,live,fx,api){
    const large=word==='火球',dir=Math.sign(b.x-a.x)||1,release=.29,hit=.64;
    const amount=large?(n??20):Math.round(20*(b.charBurn?1.25:1));
    damage(b,amount,p,live,hit);
    if(large&&p>=hit){
      for(const key of ['E','B','C']){
        const enemy=actors[key];
        if(enemy&&Math.hypot(enemy.x-b.x,enemy.y-b.y)<=45)enemy.charBurn=true;
      }
    }
    if(!live)return;
    a.face=dir;
    a.frame=p<.12?0:p<release?8:p<release+.12?11:p<.65?36:0;
    fx.push(()=>{
      const [ex,ey]=touch(b,dir);
      const geo=moveAnchors[5][1][11];
      const mouth=[a.x+dir*(geo[6]+1),a.y-geo[3]+geo[7]];
      if(p>.17&&p<release)sheet(api,'hit',.26,a.head[0]+dir,a.head[1],dir);
      if(p>=release&&p<hit){
        const flight=phase(p,release,hit);
        sheet(api,large?'ball':'shot',flight,mix(mouth[0],ex,flight),mix(mouth[1],ey,flight)-2*Math.sin(Math.PI*flight),dir);
      }
      if(p>=hit){
        if(large)sheet(api,'burst',phase(p,hit,1),b.body[0],b.body[1],dir);
        else sheet(api,'hit',phase(p,hit,.92),ex,ey,dir);
      }
    });
  }
  function apply(actors,event,p,live,fx,plan,beatMs,api){
    if(plan.mon.id!==5)return false;
    const {from,to,word,n}=event,a=actors[from],b=actors[to];
    if(word==='@灼伤'){
      // The splash applies its own radius check at impact. Its following beat holds the result.
      if(!(plan.branch===1&&plan.slot==='skill'))a.charBurn=true;
      return true;
    }
    if(word==='@未灼伤'){a.charBurn=false;return true;}
    if(word==='锁定'||word==='爆炎')return true;
    if(word==='撞击'){
      const hit=.54;
      damage(b,n??18,p,live,hit);
      if(live){
        a.frame=api.cel(a,p,hit,false);
        const stride=Math.sin(Math.PI*phase(p,.32,.78));
        const right=moveAnchors[a.id][1][a.frame??0][2];
        a.x+=a.face*Math.min(4,23-right)*stride;
        if(p>=hit&&p<hit+.26)fx.push(()=>sheet(api,'thud',phase(p,hit,hit+.26),...touch(b,a.face),a.face));
      }
      return true;
    }
    if(['快抓','反快抓','抓','火拳'].includes(word)){melee(a,b,word,n,p,live,fx,api);return true;}
    if(word==='火星'||word==='火球'){
      let target=b;
      if(word==='火星'){
        const available=['E','B','C'].map(k=>actors[k]).filter(enemy=>enemy&&!enemy.hidden&&enemy.hp>0&&Math.hypot(enemy.x-a.x,enemy.y-a.y)<=125);
        target=available.find(enemy=>enemy.charBurn)||actors.E;
      }
      ranged(a,target,actors,word,n,p,live,fx,api);
      return true;
    }
    return false;
  }
  return {layout,status,apply};
})();
