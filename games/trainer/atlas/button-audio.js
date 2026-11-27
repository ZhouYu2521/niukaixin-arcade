// Shared by the menus, the battlefield and the standalone atlas.
(()=>{
  const root=new URL('ui-audio/',document.currentScript.src);
  const samples={};
  for(const [name,file] of Object.entries({hover:'buttonhover1.wav',click:'buttonclick1.wav'})){
    const audio=new Audio(new URL(file,root));
    audio.preload='auto';
    samples[name]=audio;
  }
  function play(name){
    let volume=1;
    try{volume=Math.min(1,Math.max(0,Number(localStorage.getItem('dugou.volume.1')??100)/100))}catch{}
    if(!volume)return;
    const audio=samples[name];
    audio.volume=volume;
    audio.currentTime=0;
    audio.play().catch(()=>{});
  }
  function control(target){
    const button=target.closest?.('button,[role="button"],a[href],summary,input[type="button"],input[type="submit"]');
    if(button&&!button.closest(':disabled,[aria-disabled="true"],[inert]'))return button;
  }
  document.addEventListener('pointerover',event=>{
    const button=control(event.target);
    if(event.pointerType==='mouse'&&button&&!button.contains(event.relatedTarget))play('hover');
  },true);
  let pressed;
  document.addEventListener('pointerdown',event=>{
    pressed=event.pointerType==='mouse'&&event.button===0?control(event.target):undefined;
    if(pressed)play('click');
  },true);
  document.addEventListener('click',event=>{
    const button=control(event.target);
    if(button&&!(button===pressed&&event.detail>0))play('click');
    pressed=undefined;
  },true);
})();
