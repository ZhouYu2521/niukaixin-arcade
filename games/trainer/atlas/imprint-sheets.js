// Both offline entry points load this classic script before their combat renderer.
const imprintSheets = (() => {
  const folder = new URL(document.currentScript.src.includes('/kanto/') ? 'imprints/' : 'move-art/imprints/', document.currentScript.src);
  const images = new Map();
  function load(key, ready) {
    if (!imprintSheetIndex[key]) return;
    if (!images.has(key)) {
      const image = new Image();
      if (ready) image.onload = ready;
      image.src = new URL(key + '.png', folder).href;
      images.set(key, image);
    }
    return images.get(key);
  }
  function mount(container) {
    const slots=[];
    let used=0;
    function draw(key,x,y,age,options={}){
      const meta=imprintSheetIndex[key];
      if(!meta||age<0||!Number.isFinite(age))return;
      const raw=Math.floor(age*meta.fps);
      if(raw>=meta.frames&&!meta.loop&&!options.loop)return;
      const frame=raw%meta.frames,scale=options.scale??1;
      const [w,h]=meta.frameSize,[px,py]=meta.pivot;
      let node=slots[used++];
      if(!node){
        node=document.createElement('span');
        node.setAttribute('aria-hidden','true');
        node.style.cssText='position:absolute;left:0;top:0;pointer-events:none;background-repeat:no-repeat;image-rendering:pixelated;transform-origin:0 0';
        container.append(node);slots.push(node);
      }
      if(node.dataset.fxKey!==key){
        node.dataset.fxKey=key;
        node.style.backgroundImage='url("'+load(key).src+'")';
        node.style.width=w+'px';node.style.height=h+'px';
      }
      node.hidden=false;node.dataset.fxFrame=frame;
      node.style.backgroundPosition=(-frame%meta.columns*w)+'px '+(-Math.floor(frame/meta.columns)*h)+'px';
      const sx=options.flip?-scale:scale;
      const left=Math.round(x+(options.dx??0))-px*sx;
      const top=Math.round(y+(options.dy??0))-py*scale;
      node.style.transform='translate('+left+'px,'+top+'px) scale('+sx+','+scale+')';
      node.style.opacity=options.opacity??1;
    }
    return {begin(){used=0},draw,end(){for(let i=used;i<slots.length;i++)slots[i].hidden=true},
      clear(){for(const node of slots)node.remove();slots.length=0;used=0}};
  }
  return {load,mount};
})();
