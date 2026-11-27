// Exported pixel animation parts follow the current battle poses, including moving targets.
globalThis.kantoMoveFilm=(()=>{
  const base=new URL('move-film/',document.currentScript.src),films=new Map(),pending=new Map();
  function load(id,slot,ready,filmKey){
    if(id==null||!['basic','skill'].includes(slot))return;
    const key=filmKey??id+'-'+slot;
    if(films.has(key))return films.get(key);
    if(!pending.has(key)){
      pending.set(key,new Set());
      const tag=document.createElement('script');
      tag.src=new URL(encodeURIComponent(key)+'.js',base);
      tag.onerror=()=>{pending.delete(key);tag.remove()};
      tag.onload=()=>tag.remove();document.head.append(tag);
    }
    if(ready)pending.get(key).add(ready);
  }
  function register(key,film){
    film.url=new URL(encodeURIComponent(key)+'.png',base).href;
    const image=new Image();image.src=film.url;
    films.set(key,film);
    const listeners=pending.get(key);pending.delete(key);
    if(listeners?.size)image.decode().then(()=>listeners.forEach(fn=>fn())).catch(()=>{});
  }
  const roles=['self','primary','side','back','ally','ally2'];
  function mount(container){
    const sprites=[];let count=0;
    function draw(score,entry,time,layer,actors){
      const film=load(score.id,score.slot,undefined,score.filmKey);
      if(!film||time<0||time>1)return;
      const frame=film.frames[Math.round(time*(film.frames.length-1))];
      const coords=frame[0],parts=frame[layer==='front'?2:1];
      for(const [u,v,w,h,x,y,first,second,blend,stretch] of parts){
        if(score.liveChain&&[first,second].some(role=>role>=2&&role<=3&&!score.targets.includes(roles[role])))continue;
        const a=actors[roles[first]],b=actors[roles[second]];
        if(!a||!b)continue;
        const firstPort=a.body??[a.x,a.y-7],endPort=b.body??[b.x,b.y-7];
        const ax=coords[first*2],ay=coords[first*2+1],bx=coords[second*2],by=coords[second*2+1];
        const ratio=blend/255;
        let dx=x+(firstPort[0]-ax)*(1-ratio)+(endPort[0]-bx)*ratio;
        let dy=y+(firstPort[1]-ay)*(1-ratio)+(endPort[1]-by)*ratio;
        // Match the projectile to this species' release point and the current
        // defender's silhouette, including tall bosses and moving targets.
        if(frame[3]&&layer==='back'){
          const [sx,sy,tx,ty]=frame[3],start=actors.self.release,end=actors.primary.contactEdge;
          if(start){dx+=(start[0]-sx-firstPort[0]+ax)*(1-ratio);dy+=(start[1]-sy-firstPort[1]+ay)*(1-ratio)}
          if(end){dx+=(end[0]-tx-endPort[0]+bx)*ratio;dy+=(end[1]-ty-endPort[1]+by)*ratio}
        }
        let transform='translate('+Math.round(dx)+'px,'+Math.round(dy)+'px)';
        if(stretch){
          const len=Math.hypot(bx-ax,by-ay),vx=endPort[0]-firstPort[0],vy=endPort[1]-firstPort[1],newLen=Math.hypot(vx,vy);
          if(len>1&&newLen>1){
            const cx=(bx-ax)/len,cy=(by-ay)/len,nx=vx/newLen,ny=vy/newLen,k=newLen/len;
            const m11=k*nx*cx+ny*cy,m12=k*ny*cx-nx*cy,m21=k*nx*cy-ny*cx,m22=k*ny*cy+nx*cx;
            dx=firstPort[0]+m11*(x-ax)+m21*(y-ay);
            dy=firstPort[1]+m12*(x-ax)+m22*(y-ay);
            transform='matrix('+[m11,m12,m21,m22,dx,dy].join(',')+')';
          }
        }
        let node=sprites[count++];
        if(!node){
          node=document.createElement('span');node.style.cssText='position:absolute;inset:0 auto auto 0;pointer-events:none;image-rendering:pixelated;transform-origin:0 0;background-repeat:no-repeat';
          node.setAttribute('aria-hidden','true');container.append(node);sprites.push(node);
        }
        if(score.slot==='basic'&&score.rangeMode==='projectile'&&layer==='back'&&actors.projectileScale>1){
          const k=actors.projectileScale;
          transform+=' translate('+w/2+'px,'+h/2+'px) scale('+k+') translate('+(-w/2)+'px,'+(-h/2)+'px)';
        }
        node.hidden=false;
        const key=score.filmKey??score.id+'-'+score.slot;
        if(node.dataset.moveFilm!==key){
          node.dataset.moveFilm=key;node.style.backgroundImage='url("'+film.url+'")';
        }
        node.style.backgroundPosition=-u+'px '+(-v)+'px';
        node.style.width=w+'px';node.style.height=h+'px';node.style.transform=transform;
      }
    }
    return {begin(){count=0},draw,end(){for(let i=count;i<sprites.length;i++)sprites[i].hidden=true},clear(){for(const s of sprites)s.remove();sprites.length=count=0}};
  }
  return {load,register,mount};
})();
