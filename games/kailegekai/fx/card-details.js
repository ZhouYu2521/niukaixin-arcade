/* Inspect unlocked appearances only; viewing never writes equipment or progress. */
(() => {
  'use strict';
  const formNames=['幼体','成长期','最终形态'];
  const images=new Map();
  function image(src){
    if(!images.has(src)){
      const promise=new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('Form preview unavailable'));img.src=src;}).catch(error=>{if(images.get(src)===promise)images.delete(src);throw error;});
      images.set(src,promise);if(images.size>8)images.delete(images.keys().next().value);
    }
    return images.get(src);
  }
  function thumbnail(canvas,model,stage){
    const token=canvas.previewToken=(canvas.previewToken||0)+1;
    delete canvas.dataset.error;
    image(model.art).then(img=>{
      if(stage.cancelled||token!==canvas.previewToken)return;
      const source=KaikaArtFrames.appearance(img,model.artFrame,model.artExcludeRuns,model.paletteId),ctx=canvas.getContext('2d');
      const k=Math.min(120/source.width,120/source.height),w=source.width*k,h=source.height*k;
      ctx.clearRect(0,0,144,144);ctx.imageSmoothingEnabled=false;ctx.drawImage(source,(144-w)/2,(144-h)/2,w,h);canvas.dataset.ready='1';
    }).catch(()=>{if(!stage.cancelled&&token===canvas.previewToken)canvas.dataset.error='1';});
  }
  function getOptions(model,save=globalThis.PackGame?.save){
    const d=save?.loadout,R=globalThis.PackDeckRules,E=globalThis.PackEffects,A=globalThis.PackCardArt,i=model.cardIndex;
    if(!d||!R||!E||!A||!Number.isInteger(i)||!R.CARDS[i])return null;
    if(!R.owns(d,i)&&!(d.discovered?.[i]>0)&&!(d.shinyDiscovered?.[i]>0))return null;
    const level=Math.max(1,R.xpLevel(d.cardXP[i])),maxStage=Math.min(2,Math.max(0,E.stageOf(level)-1));
    const stages=Array.from({length:maxStage+1},(_,stage)=>stage);
    const appearances=(d.cardSkins?.[i]&1)||d.shinyDiscovered?.[i]>0?[false,true]:[false];
    if(model.silhouette&&model.shiny&&!appearances.includes(true))return null;
    const lineages=(d.cardSkins?.[i]&2)||d.seenQualities?.[i]===5?[false,true]:[false];
    const initialAncient=!!(model.ancient??(model.rarity===5))&&lineages.includes(true);
    function select(stage,shiny,ancient=initialAncient){
      if(!stages.includes(stage)||!appearances.includes(shiny)||!lineages.includes(ancient))return null;
      const current=A.loadoutModel(d,i,{collection:true,quality:model.rarity,shiny,ancient,forceKnown:true});
      const art=A.visual(current.familyId,stage,current.rarity,shiny,ancient);
      if(!art)return null;
      const name=(i<6?R.CARDS[i].name:art.creatureName)+(shiny?' · 异色':'');
      return {...model,...current,...art,name,watermark:current.watermark,silhouette:0,canvasOnly:model.canvasOnly,interactive:model.interactive,ambient:model.ambient,materialTime:model.materialTime,
        accessibleLabel:name+'，'+formNames[stage]+'，'+(ancient?'远古外观':'原生外观')+'，'+E.QUALITY_NAMES[current.rarity]+'，'+current.level+'级'};
    }
    return {stages,appearances,lineages,stage:Math.max(0,Math.min(maxStage,model.stage||0)),shiny:!!model.shiny&&appearances.includes(true),ancient:initialAncient,select};
  }
  function mount(stage){
    const options=getOptions(stage.card.model);if(!options)return;
    stage.dialog.classList.add('kk-inspect-detail');
    let form=options.stage,shiny=options.shiny,ancient=options.ancient;
    const panel=document.createElement('div');panel.className='kk-inspect-variants';
    const groups=[];
    function apply(){
      const model=options.select(form,shiny,ancient);if(!model)return;
      stage.card.state.silhouette=0;stage.card.set(model);
      stage.dialog.dataset.inspectStage=String(form);stage.dialog.dataset.inspectShiny=String(Number(shiny));
      stage.dialog.dataset.inspectAncient=String(Number(ancient));
      for(const {root,values,axis}of groups){
        const selected=axis==='stage'?form:axis==='shiny'?shiny:ancient;
        root.dataset.selected=String(Number(selected));
        for(const [index,button]of [...root.children].entries()){
          button.setAttribute('aria-pressed',String(values[index]===selected));
          const key=Number(shiny)+':'+Number(ancient);
          if(axis==='stage'&&(button.dataset.previewKey!==key||button.querySelector('canvas').dataset.error==='1')){button.dataset.previewKey=key;thumbnail(button.querySelector('canvas'),options.select(values[index],shiny,ancient),stage);}
        }
      }
    }
    function group(axis,values,label,names){
      if(values.length<2)return;
      const root=document.createElement('div');root.className='kk-inspect-group';root.dataset.axis=axis;root.setAttribute('role','group');root.setAttribute('aria-label',label);
      values.forEach((value,index)=>{const button=document.createElement('button');button.type='button';button.dataset[axis]=String(Number(value));root.append(button);
        if(axis==='stage'){const preview=document.createElement('span'),canvas=document.createElement('canvas');preview.className='kk-form-preview';canvas.width=canvas.height=144;canvas.setAttribute('aria-hidden','true');preview.append(canvas);button.append(preview);}
        const label=document.createElement('span');label.textContent=names[index];button.append(label);
        button.addEventListener('click',()=>choose(index),{signal:stage.abort.signal});
      });
      function choose(index){if(axis==='stage')form=values[index];else if(axis==='shiny')shiny=values[index];else ancient=values[index];apply();globalThis.KaikaFX?.Sound.play('ui_select',-8);}
      root.addEventListener('keydown',event=>{
        if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
        const index=[...root.children].indexOf(event.target);if(index<0)return;event.preventDefault();
        const next=event.key==='Home'?0:event.key==='End'?values.length-1:(index+(event.key==='ArrowRight'?1:values.length-1))%values.length;
        choose(next);root.children[next].focus({preventScroll:true});
      },{signal:stage.abort.signal});
      groups.push({root,axis,values});panel.append(root);
    }
    group('stage',options.stages,'已解锁形态',options.stages.map(i=>formNames[i]));
    group('ancient',options.lineages,'已解锁远古外观',['原生','远古']);
    group('shiny',options.appearances,'已解锁外观',['普通','异色']);
    apply();
    stage.dialog.style.setProperty('--inspect-controls',(groups.some(g=>g.axis==='stage')?96:0)+(groups.some(g=>g.axis!=='stage')?48:0)+'px');
    if(groups.length)stage.dialog.classList.add('has-variants');
    const looks=groups.filter(g=>g.axis!=='stage');
    if(looks.length){const row=document.createElement('div');row.className='kk-inspect-looks'+(looks.length===1?' is-single':'');for(const look of looks)row.append(look.root);stage.holder.before(row);}
    if(panel.children.length)stage.holder.after(panel);stage.resize();
    addEventListener('resize',()=>stage.resize(),{signal:stage.abort.signal});
    addEventListener('online',()=>{if(!stage.cancelled)apply();},{signal:stage.abort.signal});
  }
  globalThis.PackCardDetails={getOptions,mount};
})();
