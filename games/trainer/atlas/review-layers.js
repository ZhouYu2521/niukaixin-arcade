// A fixed 320×144 scenegraph. One DOM node represents one already-rendered sprite frame.
function createReviewLayers(viewport){
  const stage=document.createElement('div');
  stage.className='review-scene';viewport.replaceChildren(stage);
  function resize(){
    const width=viewport.clientWidth,height=viewport.clientHeight;
    const scale=Math.min(width/320,height/144);
    stage.style.transform='translate('+((width-320*scale)/2)+'px,'+((height-144*scale)/2)+'px) scale('+scale+')';
  }
  new ResizeObserver(resize).observe(viewport);resize();
  let cursor=0,matrix=new DOMMatrix(),stack=[],cropBottom;
  const nodes=[];
  function layer(role,x,y,w,h){
    let node=nodes[cursor++];
    if(!node){node=document.createElement('div');stage.append(node);nodes.push(node);}
    if(role!=='film'||node.className!=='review-film'){node.replaceChildren();delete node.reviewFilm;}
    node.className='review-'+role;node.hidden=false;
    node.style.cssText='width:'+w+'px;height:'+h+'px;transform:'+matrix.translate(x,y).toString()+';';
    delete node.dataset.sheet;
    if(cropBottom!==undefined){
      const inverse=matrix.inverse(),limit=new DOMPoint(0,cropBottom).matrixTransform(inverse).y-y;
      if(limit<h)node.style.clipPath='inset(0 0 '+Math.max(0,h-limit)+'px 0)';
    }
    return node;
  }
  function sprite(asset,sx,sy,sw,sh,x,y,w,h){
    if(!asset?.naturalWidth)return;
    if(arguments.length===3){x=sx;y=sy;w=sw=asset.naturalWidth;h=sh=asset.naturalHeight;sx=sy=0;}
    else if(arguments.length===5){x=sx;y=sy;w=sw;h=sh;sw=asset.naturalWidth;sh=asset.naturalHeight;sx=sy=0;}
    if(!(w>0&&h>0&&sw>0&&sh>0))return;
    const node=layer('sprite',x,y,w,h);
    const rx=w/sw,ry=h/sh;
    node.dataset.sheet=asset.getAttribute('src');
    node.style.backgroundImage='url("'+asset.src+'")';
    node.style.backgroundSize=asset.naturalWidth*rx+'px '+asset.naturalHeight*ry+'px';
    node.style.backgroundPosition=(-sx*rx)+'px '+(-sy*ry)+'px';
    return node;
  }
  function bar(x,y,color,w=1,h=w){
    if(w>0&&h>0)layer('hud',Math.round(x),Math.round(y),w,h).style.backgroundColor=color;
  }
  function label(text,x,y,color){
    const w=Math.max(12,Array.from(String(text)).reduce((a,c)=>a+(c.charCodeAt(0)>255?9:5),6));
    const node=layer('label',Math.min(320-w,Math.max(0,x-w/2)),y-9,w,12);
    node.textContent=text;node.style.color=color;
  }
  function guideLine(x,y,xx,yy,color,width=1){
    const length=Math.hypot(xx-x,yy-y);if(!length)return;
    const node=layer('guide',x,y,length,width);node.style.backgroundColor=color;node.style.rotate='0deg';
    node.style.transform=matrix.translate(x,y).rotate(Math.atan2(yy-y,xx-x)*180/Math.PI).toString();
  }
  function guideRing(x,y,rx,ry,color,start=0,end=2*Math.PI){
    if(rx<=0||ry<=0)return;
    const node=layer('guide-ring',x-rx,y-ry,rx*2,ry*2);node.style.borderColor=color;
    if(end-start<Math.PI*2-.001)node.style.maskImage='conic-gradient(from '+(start*180/Math.PI+90)+'deg,black 0 '+(end-start)*180/Math.PI+'deg, transparent 0)';
  }
  return {
    begin(){cursor=0;matrix=new DOMMatrix();cropBottom=undefined;stack=[];},
    end(){for(let i=cursor;i<nodes.length;i++)nodes[i].hidden=true;},
    clear(){for(const node of nodes)node.hidden=true;},
    save(){stack.push([matrix,cropBottom]);},
    restore(){[matrix,cropBottom]=stack.pop();},
    cutAt(y){cropBottom=y;},
    translate(x,y){matrix=matrix.translate(x,y);},scale(x,y){matrix=matrix.scale(x,y);},
    rotate(r){matrix=matrix.rotate(r*180/Math.PI);},
    transform(a,b,c,d,e,f){matrix=matrix.multiply(new DOMMatrix([a,b,c,d,e,f]));},
    film(score,entry,time,pass,actors,ready){
      kantoMoveFilm.load(score.id,score.slot,ready);
      const container=layer('film',0,0,320,144);
      const player=container.reviewFilm??=kantoMoveFilm.mount(container);
      player.begin();player.draw(score,entry,time,pass,actors);player.end();
    },
    sprite,bar,label,guideLine,guideRing
  };
}
