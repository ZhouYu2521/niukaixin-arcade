/* Reviewed character art shared by collection faces, details and the complete art book. */
(() => {
  'use strict';
  const catalog=KaikaEvolutionCatalog,byId=new Map(catalog.families.map(f=>[f.id,f]));
  // Existing save slots keep their meanings and counts; these bindings only choose artwork.
  const bindings=['triple-mantis','coin-scarab','prism-ray','gold-puffer','fire-anteater','charge-gecko'];
  const stageOf=level=>level>=4?2:level>=3?1:0;
  function visual(family,stage,quality,shiny=false,ancient=quality===5){
    if(typeof family==='string')family=byId.get(family);
    if(!family)return null;
    stage=Math.min(2,Math.max(0,Math.floor(stage)||0));
    const v=ancient?family.ancient:family;
    return {watermark:family.cardType==='blade'?'blade':null,familyId:family.id,creatureName:v.forms[stage].name,art:v.art,artFrame:v.artFrames[stage],artExcludeRuns:v.artExcludeRuns?.[stage]||[],artFit:[[300,280],[365,330],[435,370]][stage],paletteId:shiny?(ancient?v.shinyPaletteId:family.id):null,preserveArt:true,shiny,ancient,stage};
  }
  function collection(index,count,quality,shiny=false,experience=count){
    const P=PackProgression,c=P.CARDS[index];if(!c)return null;
    const level=P.cardLevel(experience),stage=stageOf(level),art=visual(bindings[index],stage,quality,shiny);
    return {...art,name:c.name+(shiny?' · 异色':''),rarity:quality,level,element:byId.get(bindings[index]).element,
      description:`${c.description} +${Math.round(level*c.step*100)}%`,effect:c.description,
      progress:Math.max(0,Math.min(1,(experience-(2**level-1))/Math.max(1,2**level))),seed:.37+index*.81+quality*.17,creatureLife:true,materialTime:0};
  }
  function preview(index,stage,quality,shiny=false){
    const f=catalog.families[index],art=visual(f,stage,quality,shiny);if(!art)return null;
    return {...art,name:art.creatureName+(shiny?' · 异色':''),rarity:quality,level:[1,3,4][art.stage],element:f.element,
      effect:f.effect,description:'',progress:1,seed:.37+index*.81+quality*.17,creatureLife:true,materialTime:0};
  }
  function loadoutModel(save,index,options={}){
    const R=PackDeckRules,E=PackEffects,c=R.CARDS[index];if(!c)return null;
    const shiny=options.shiny??!!(save.cardAppearance[index]&1),historical=options.collection===true;
    const known=options.forceKnown||(historical?(shiny?save.shinyDiscovered[index]:save.discovered[index])>0:R.owns(save,index,shiny?1:0));
    const level=Math.max(1,Math.min(E.GROWTH.maxLevel,options.level??R.xpLevel(save.cardXP[index]))),quality=options.quality??(historical?Math.max(0,save.seenQualities[index]):R.ownedQuality(save,index));
    const stage=Math.min(2,Math.max(0,E.stageOf(level)-1)),profile=KaikaIdentity.get(index<6?{familyId:bindings[index]}:c.id),art=visual(profile.familyId,stage,quality,shiny,options.ancient??(quality===5));
    return {...art,cardIndex:index,name:(index<6?c.name:art?.creatureName||c.name)+(shiny?' · 异色':''),level:known?level:0,rarity:quality,watermark:c.kind==='weapon'?'blade':null,
      element:profile.family?.element||'forest',description:R.cardDescription(c,level,quality,shiny),effect:c.step?c.description:profile.family?.effect||c.effectName,
      progress:level>=E.GROWTH.maxLevel?1:R.xpProgress(save,index).current/100,seed:.37+index*.31,creatureLife:true,materialTime:0,silhouette:known?0:1,silhouetteColor:'#101719',interactive:false,ambient:false};
  }
  globalThis.PackCardArt={catalog,bindings,stageOf,visual,collection,preview,loadoutModel};
})();
