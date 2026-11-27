/* Canvas2D loss is a storage failure, not a JS exception. Never cancel its
   default restoration; suspend game rendering until the surface is usable. */
(() => {
  'use strict';
  function create(canvas,ctx,{onLost=()=>{},onRestored=()=>{}}={}){
    let blocked=false,recentLosses=[];
    let lost=false,losses=0,restores=0,since=0,timer=0,polls=0,panel,message,reload,oldVisibility='';
    function report(source,detail){globalThis.KaikaDiagnostics?.report(source,detail);}
    function notice(){
      if(panel)return;
      oldVisibility=canvas.style.visibility;canvas.style.visibility='hidden';
      panel=document.createElement('div');panel.className='canvas-recovery';panel.setAttribute('role','status');
      Object.assign(panel.style,{position:'absolute',inset:'0',zIndex:'35',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:'14px',padding:'24px',textAlign:'center',background:'#233337',color:'#e1ece8',font:'14px sans-serif'});
      message=document.createElement('p');message.textContent='画面正在恢复，游戏已暂停';
      reload=document.createElement('button');reload.type='button';reload.hidden=true;reload.textContent='重新载入游戏';
      Object.assign(reload.style,{padding:'12px 18px',border:'1px solid #e7b957',borderRadius:'5px',background:'#233337',color:'#e7b957',font:'inherit'});
      reload.onclick=()=>location.reload();panel.append(message,reload);canvas.parentElement?.append(panel);
    }
    function restored(reason='event'){
      if(!lost||blocked)return;
      if(typeof ctx.isContextLost==='function'&&ctx.isContextLost())return;
      if(timer)clearTimeout(timer);timer=0;
      try{onRestored();}catch(error){report('canvas.restore.error',error);message.textContent='画面暂时无法恢复，进度已保存';reload.hidden=false;return;}
      lost=false;restores++;canvas.style.visibility=oldVisibility;panel?.remove();panel=null;
      report('canvas.contextrestored','Game canvas restored by '+reason+' after '+Math.round(performance.now()-since)+'ms');
    }
    function probe(){
      timer=0;if(!lost)return;
      if(typeof ctx.isContextLost==='function'&&!ctx.isContextLost()){restored('probe');return;}
      polls++;
      if(polls<8)timer=setTimeout(probe,250);
      else{message.textContent='画面暂时无法恢复，进度已保存';reload.hidden=false;report('canvas.restore.timeout','No usable canvas after 2000ms');}
    }
    function loss(){
      if(lost)return;
      lost=true;losses++;since=performance.now();polls=0;recentLosses=recentLosses.filter(at=>since-at<10000);recentLosses.push(since);
      notice();
      try{onLost();}catch(error){report('canvas.loss.cleanup',error);}
      report('canvas.contextlost','Game canvas context lost');
      if(recentLosses.length>=3){blocked=true;message.textContent='画面连续恢复失败，进度已保存，请重新载入';reload.hidden=false;report('canvas.restore.unstable','3 canvas losses within 10s; automatic redraw suspended');return;}
      // contextlost.preventDefault() would suppress automatic Canvas2D restore.
      timer=setTimeout(probe,250);
    }
    canvas.addEventListener('contextlost',loss);
    canvas.addEventListener('contextrestored',()=>restored('event'));
    return {get lost(){return lost||blocked;},get status(){return{lost,blocked,losses,restores,polls,lossAgeMs:lost?Math.round(performance.now()-since):0};}};
  }
  globalThis.PackCanvasRecovery={create};
})();
