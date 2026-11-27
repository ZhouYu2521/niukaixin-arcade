// Each group is one rigid pixel motif. Its center travels and its whole silhouette turns.
const layer = document.getElementById('background-pixels');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const shapes = [
  [[-.46,.21,.19],[-.27,-.04,.25],[-.02,-.29,.25],[.29,-.39,.14]],
  [[-.29,.07,.22],[-.07,-.2,.27]],
  [[-.34,-.34,.16],[-.18,-.18,.25],[.07,.07,.23],[-.34,.07,.16]]
];
const random = (min,max) => min + Math.random()*(max-min);
const seeds = [[.06,.055],[.23,.06],[.93,.04],[.984,.4],[.38,.92],[.67,.89],
               [.96,.93],[.17,.7],[.42,.1],[.8,.42],[.5,.56],[.82,.8]];
const groups = seeds.map(([x,y], index) => {
  const element = document.createElement('span');
  const shape=shapes[index%shapes.length];
  const count=1+Math.floor(random(0,shape.length));
  for (const [dx,dy,size] of shape) {
    const square = document.createElement('i');
    Object.assign(square.style,{left:(.5+dx)+'em',top:(.5+dy)+'em',width:size+'em',height:size+'em'});
    square.classList.toggle('dormant',element.childElementCount>=count);
    element.append(square);
  }
  element.style.opacity=random(.32,.54);
  layer.append(element);
  return {element,x,y,count,changeIn:random(.7,2.6),size:random(56,86),heading:random(0,2*Math.PI),angle:random(-40,40),
    turn:random(-12,12),spin:(Math.random()<.5?-1:1)*random(19,43),speed:random(32,55),nextTurn:0};
});

let width, height, scale, previous=0, frame=0;
function paint(g) {
  const side=g.size*scale;
  g.element.style.transform='translate('+Math.round(g.x*width-side/2)+'px,'+
    Math.round(g.y*height-side/2)+'px) rotate('+g.angle+'deg)';
}
function resize(){
  width=layer.clientWidth;height=layer.clientHeight;
  scale=Math.max(.45,Math.min(width/1584,height/993));
  for(const g of groups){g.element.style.fontSize=g.size*scale+'px';paint(g)}
}
function advance(now){
  const dt=Math.min((now-previous)/1000,.05);
  previous=now;
  for(const g of groups){
    g.changeIn-=dt;
    if(g.changeIn<=0){
      const limit=g.element.childElementCount;
      const grow=g.count===1 || (g.count<limit && Math.random()<.5);
      if(grow){
        g.element.children[g.count++].classList.remove('dormant');
      }else{
        g.element.children[--g.count].classList.add('dormant');
      }
      g.changeIn=random(1.2,3.4);
    }
    if(now>=g.nextTurn){g.turn=random(-.52,.52);g.nextTurn=now+random(1800,4800)}
    g.heading+=g.turn*dt;
    g.angle=(g.angle+g.spin*dt)%360;
    g.x+=Math.cos(g.heading)*g.speed*scale*dt/width;
    g.y+=Math.sin(g.heading)*g.speed*scale*dt/height;
    const rx=g.size*scale*.55/width, ry=g.size*scale*.55/height;
    if(g.x<rx||g.x>1-rx){g.x=Math.min(1-rx,Math.max(rx,g.x));g.heading=Math.PI-g.heading}
    if(g.y<ry||g.y>1-ry){g.y=Math.min(1-ry,Math.max(ry,g.y));g.heading=-g.heading}
    paint(g);
  }
  frame=requestAnimationFrame(advance);
}
function sync(){
  cancelAnimationFrame(frame);
  previous=performance.now();
  if(!still.matches&&!document.hidden)frame=requestAnimationFrame(advance);
}
resize();
new ResizeObserver(resize).observe(layer);
still.addEventListener('change',sync);
document.addEventListener('visibilitychange',sync);
sync();
