let catalog;
const descriptions={
 ACH_RANK3:'培养出一只处于第三进化阶段的宝可梦。',
 ACH_FIVE_RANK3:'派出至少五只第三进化阶段的宝可梦并赢得战斗。',
 ACH_NO_RANK2:'全程使用初始形态的宝可梦，以普通或困难难度通关。',
 ACH_BABYLON:'以困难难度通关，终局至少两只队员，招募系别各不相同。',
 ACH_PURE_FACTION:'以困难难度通关，终局至少两只队员均属于同一招募系别。',
 ACH_CODEX_UNITS:'在战役或无尽中招募、进化并记录关都全部 151 种宝可梦。'
};
const specialStatus={
 ACH_RANKED:'需要原版排行榜登记',ACH_SPEEDRUN:'需要原版排行榜登记',
 ACH_SYNERGY_MAX:'原版阵营限定',ACH_SYNERGY_ALL:'原版阵营限定',
 ACH_ALL:'含原版限定成就'
};
export async function showAchievements(root){
  const busy=document.createElement('p');
  busy.textContent='正在读取成就…';
  root.replaceChildren(busy);
  try{
    if(!catalog){
      const response=await fetch('data/collection-catalog.json');
      if(!response.ok)throw Error();
      catalog=await response.json();
    }
    if(!busy.isConnected)return;
    const progress=new Map(CampaignProgress.achievementRows(catalog).map(row=>[row.id,row]));
    const {categories,definitions}=catalog.achievements;
    const list=document.createElement('div'),filter=document.createElement('select'),label=document.createElement('label');
    label.textContent='成就分类　';label.append(filter);
    const complete=id=>progress.get(id)?.unlockedAt!=null;
    for(const category of categories){
      filter.add(new Option(catalog.text[category.label]+'　'+category.ids.filter(complete).length+' / '+category.ids.length,category.key));
    }
    function draw(){
      list.replaceChildren();
      for(const id of categories[filter.selectedIndex].ids){
        const row=progress.get(id),done=complete(id),hide=!done&&definitions.find(def=>def.id===id).hidden;
        const prefix=hide?'achievements_hidden':'ach_'+id.slice(4).toLowerCase();
        const entry=document.createElement('article'),name=document.createElement('strong'),desc=document.createElement('p'),count=document.createElement('small');
        name.textContent=catalog.text[prefix+'_name'];desc.textContent=(!hide&&descriptions[id])||catalog.text[prefix+'_desc'];
        count.textContent=done?'已达成':specialStatus[id]??(row.have!=null&&row.need!=null?row.have+' / '+row.need:'待达成');
        entry.append(name,count,desc);list.append(entry);
      }
    }
    list.className='achievement-list';filter.onchange=draw;root.replaceChildren(label,list);draw();
  }catch{if(busy.isConnected)busy.textContent='成就读取失败，请重新打开。'}
}
