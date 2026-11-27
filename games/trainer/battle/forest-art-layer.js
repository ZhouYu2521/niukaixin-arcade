// Local CSS coordinates. All animation phases come from the caller's game clock.
export function artLayer(parent,className,styles={}){
  const node=document.createElement('div');
  node.className=className;
  node.setAttribute('aria-hidden','true');
  Object.assign(node.style,{position:'absolute',pointerEvents:'none'},styles);
  parent.append(node);
  return node;
}
const sessions=new WeakMap();
export function artFrame(node,paint){
  let player=sessions.get(node);
  if(!player){player=imprintSheets.mount(node);sessions.set(node,player)}
  player.begin();paint(player);player.end();
}
export function phaseSprite(player,key,x,y,progress,scale=1,extras){
  const meta=imprintSheetIndex[key];
  const part=Math.min(.9999,Math.max(0,progress));
  player.draw(key,x,y,part*meta.frames/meta.fps,{scale,...extras});
}
