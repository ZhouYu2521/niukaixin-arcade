/* A shared usable viewport for the game, navigation and modal surfaces. */
(() => {
  'use strict';
  const root=document.documentElement,ua=navigator.userAgent||'';
  const mobile=/Android|iPhone|iPad|iPod/i.test(ua)||(navigator.maxTouchPoints>1&&/Macintosh/.test(ua));
  const embedded=mobile&&(/\bwv\b|TBS\/|MQQBrowser\/|TapTap/i.test(ua)||(/iPhone|iPad|iPod/.test(ua)&&!/Safari\//.test(ua)));
  let probe,raf=0,lastKey='',status={};
  const finite=v=>typeof v==='number'&&Number.isFinite(v);
  const inset=(v,max)=>finite(v)?Math.max(0,Math.min(max,v)):0;
  function refresh(){
    raf=0;
    const view=globalThis.visualViewport,zoomed=view&&Math.abs(view.scale-1)>.01;
    // Do not reflow the interface during pinch zoom.
    if(zoomed)return;
    const width=view?.width||innerWidth,height=view?.height||innerHeight;
    if(!(width>0&&height>0))return;
    if(!probe){probe=document.createElement('div');probe.setAttribute('aria-hidden','true');probe.className='viewport-inset-probe';root.append(probe);}
    const css=getComputedStyle(probe),os={top:parseFloat(css.paddingTop)||0,right:parseFloat(css.paddingRight)||0,bottom:parseFloat(css.paddingBottom)||0,left:parseFloat(css.paddingLeft)||0};
    let info=null;
    // Optional native API. Plain H5 does not require or load a mini-game SDK.
    try{info=globalThis.tap?.getWindowInfo?.();}catch{}
    const native=info&&finite(info.windowWidth)&&finite(info.windowHeight)&&info.windowWidth>0&&info.windowHeight>0&&Math.abs(info.windowWidth-width)<3&&Math.abs(info.windowHeight-height)<3;
    const area=native&&info.safeArea,portrait=width<=height;
    // Native safeArea is in portrait screen coordinates; screenTop prevents double padding.
    const nativeArea=portrait&&area&&['top','right','bottom','left'].every(k=>finite(area[k]))&&finite(info.screenHeight)&&finite(info.screenWidth)&&area.right>area.left&&area.bottom>area.top;
    const screenTop=native&&finite(info.screenTop)?Math.max(0,info.screenTop):0;
    const topKnown=nativeArea||(native&&finite(info.statusBarHeight));
    const physicalTop=nativeArea?area.top:topKnown?info.statusBarHeight:0;
    const host=embedded||!!native;
    const fallbackTop=embedded&&!topKnown&&!os.top?48:0;
    const top=Math.max(os.top,topKnown?inset(physicalTop-screenTop,height/3):fallbackTop);
    // Keep primary tabs below the host's top controls. If the host already cropped
    // this band, screenTop subtracts it; do not infer a particular phone model.
    const hostBand=host?Math.max(0,44-Math.max(0,screenTop-physicalTop)):0;
    const bottom=Math.max(os.bottom,nativeArea?inset(screenTop+height-area.bottom,height/3):embedded?24:0);
    const sideFallback=embedded&&!portrait&&!os.left&&!os.right?48:0;
    const left=Math.max(os.left,nativeArea?inset(area.left,width/3):sideFallback);
    const right=Math.max(os.right,nativeArea?inset(info.screenWidth-area.right,width/3):sideFallback);
    const values={top:top+hostBand,bottom,left,right,width,height,x:view?.offsetLeft||0,y:view?.offsetTop||0};
    const key=JSON.stringify(values);if(key===lastKey)return;lastKey=key;
    for(const [name,value]of Object.entries(values))root.style.setProperty('--view-'+name,value+'px');
    status={...values,embedded,source:nativeArea?'native':Object.values(os).some(Boolean)?'css':embedded?'webview-fallback':'viewport'};
    root.dispatchEvent(new CustomEvent('kaika:viewport',{bubbles:true,detail:status}));
  }
  function schedule(){if(!raf)raf=requestAnimationFrame(refresh);}
  globalThis.addEventListener('resize',schedule);
  globalThis.addEventListener('orientationchange',schedule);
  globalThis.addEventListener('pageshow',schedule);
  globalThis.visualViewport?.addEventListener('resize',schedule);
  globalThis.visualViewport?.addEventListener('scroll',schedule);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule();});
  globalThis.PackViewport={refresh:schedule,get status(){return {...status};}};
  refresh();
})();
