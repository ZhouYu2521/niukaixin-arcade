/* Collection-only toolbar; legacy art-book URLs return to the normal collection. */
(() => {
  'use strict';
  const collection=document.getElementById('collectionDialog'),owned=document.getElementById('cardsGrid');
  if(!collection||!owned)return;
  collection.dataset.mode='owned';owned.hidden=false;
  const toolbar=collection.querySelector('.gallery-toolbar');
  if(toolbar){
    const label=document.createElement('div');label.className='catalog-modebar';
    const title=document.createElement('span');title.className='catalog-owned-title';title.textContent='我的收藏';label.append(title);
    toolbar.insertBefore(label,toolbar.querySelector('.gallery-options'));
  }
  const url=new URL(location.href);
  if(url.searchParams.has('artbook')){url.searchParams.delete('artbook');history.replaceState(null,'',url.pathname+url.search+url.hash);}
})();
