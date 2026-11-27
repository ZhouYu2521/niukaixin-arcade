(() => {
  const header=document.querySelector('.dex-header');
  if(!header)return;
  const pages=[
    ['evolution','进化图鉴','index.html'],
    ['pool','卡池图鉴','pool.html'],
    ['moves','招式图鉴','kanto.html'],
    ['imprints','刻印图鉴','imprints.html'],
    ['abilities','原作特性','abilities.html?view=original'],
    ['items','道具图鉴','items.html'],
    ['held','携带物图鉴','held.html'],
  ];
  const current=header.dataset.dexPage;
  header.innerHTML='<a class="dex-brand" href="index.html"><span class="ball" aria-hidden="true"></span><strong>赌狗训练师</strong></a>'+
    '<nav class="dex-nav" aria-label="图鉴导航">'+pages.filter(([key])=>!header.hasAttribute('data-embedded')||['evolution','pool','moves'].includes(key)).map(([key,label,href])=>
      '<a href="'+href+'"'+(key===current?' aria-current="page"':'')+'>'+label+'</a>'
    ).join('')+'</nav>';
})();
