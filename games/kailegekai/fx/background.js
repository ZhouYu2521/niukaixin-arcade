/* Reference background formulas with an opaque fallback and recoverable GPU resources. */
(() => {
  'use strict';
  const canvas=document.createElement('canvas'),snapshot=document.createElement('canvas'),paint=snapshot.getContext('2d',globalThis.KaikaRuntime?.canvas2D);
  if(!paint)return;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let gl=null,programs={},locations=new Map(),buffer=null,lastKey='',available=false,restores=0;
  const vs='attribute vec2 p;varying vec2 UV;void main(){UV=p;gl_Position=vec4(p*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}';
  function init(){
    available=false;lastKey='';
    if(!gl||gl.isContextLost())return;
    const compile=(type,src)=>{const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){gl.deleteShader(shader);throw Error('Background shader unavailable');}return shader;};
    programs={};locations=new Map();
    for(const [name,fs]of Object.entries(KaikaBackgroundFragments)){
      const p=gl.createProgram(),vertex=compile(gl.VERTEX_SHADER,vs),fragment=compile(gl.FRAGMENT_SHADER,fs);
      gl.attachShader(p,vertex);gl.attachShader(p,fragment);gl.linkProgram(p);gl.deleteShader(vertex);gl.deleteShader(fragment);
      if(!gl.getProgramParameter(p,gl.LINK_STATUS)){gl.deleteProgram(p);throw Error('Background program unavailable');}
      programs[name]=p;locations.set(p,{attribute:gl.getAttribLocation(p,'p'),uniforms:Object.fromEntries(['TIME','mode','res','c0','c1','c2','glow_col','glow','glow_amt','par','detail','col_a','col_b','col_c','pixel','speed','swirl','size'].map(k=>[k,gl.getUniformLocation(p,k)]))});
    }
    buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,0,1,1,0,1,1]),gl.STATIC_DRAW);available=true;
  }
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();available=false;lastKey='';});
  canvas.addEventListener('webglcontextrestored',()=>{restores++;try{init();}catch{available=false;}});
  if(!globalThis.KaikaRuntime?.disableWebGL)try{gl=canvas.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});init();}catch{available=false;}
  function render(w,h,time,title=false){
    const width=Math.max(1,Math.round(w/3)),height=Math.max(1,Math.round(h/3)),key=width+':'+height+':'+Number(title)+':'+(motion.matches?0:Math.floor(time*24));
    if(key===lastKey)return snapshot;
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
    if(snapshot.width!==width||snapshot.height!==height){snapshot.width=width;snapshot.height=height;}
    // A lost/blank GPU surface must never turn the background into a transparent overlay.
    paint.setTransform(1,0,0,1,0,0);paint.globalAlpha=1;paint.globalCompositeOperation='source-over';paint.fillStyle=title?'#070b16':'#233337';paint.fillRect(0,0,width,height);
    if(available&&!gl.isContextLost())try{
      const p=programs[title?'title_bg':'bg_swirl'],where=locations.get(p);gl.useProgram(p);gl.viewport(0,0,width,height);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enableVertexAttribArray(where.attribute);gl.vertexAttribPointer(where.attribute,2,gl.FLOAT,false,0,0);
      const loc=k=>where.uniforms[k],f=(k,v)=>gl.uniform1f(loc(k),v),v2=(k,x,y)=>gl.uniform2f(loc(k),x,y),v4=(k,x,y,z)=>gl.uniform4f(loc(k),x,y,z,1);f('TIME',motion.matches?0:time);
      if(title){gl.uniform1i(loc('mode'),0);v2('res',canvas.width,canvas.height);v4('c0',7/255,11/255,22/255);v4('c1',17/255,27/255,49/255);v4('c2',42/255,70/255,112/255);v4('glow_col',1,207/255,122/255);v2('glow',.69,.47);f('glow_amt',1);v2('par',0,0);f('detail',1);}else{v4('col_a',.13,.17,.18);v4('col_b',.18,.22,.22);v4('col_c',.22,.17,.17);f('pixel',6);f('speed',.06);f('swirl',1.6);v2('size',w,h);}
      gl.drawArrays(gl.TRIANGLES,0,6);paint.drawImage(canvas,0,0);
    }catch{available=false;}
    lastKey=key;return snapshot;
  }
  window.ReferenceBackground={render,get status(){return{available,contextLost:!!gl?.isContextLost(),restores};}};
})();
