/* Explicit A/B renderer for diagnosis; device detection is not a bug diagnosis. */
(() => {
  'use strict';
  const android=/Android/i.test(navigator.userAgent||'');
  const renderer=null,safeCanvas=false;
  const tbs=android&&/TBS\/|MQQBrowser\//i.test(navigator.userAgent||'');
  // Keep the compatibility default, but honor an explicit original-renderer
  // comparison: software-backed Canvas2D also lost its context on the affected phone.
  const software2D=renderer==='software'||(tbs&&renderer!=='original'),canvas2D=Object.freeze(software2D?{willReadFrequently:true}:{});
  // The arena's Canvas2D compatibility setting is not a card shader failure.
  // Both phone and desktop cards use the same WebGL material. Only an explicit
  // diagnostic renderer forces card fallback; production removes that override.
  const disableCardWebGL=renderer==='software'||safeCanvas,cardCanvas2D=Object.freeze(disableCardWebGL?canvas2D:{});
  const profile=Object.freeze({android,tbs,software2D,canvas2D,disableWebGL:software2D||safeCanvas,disableCardWebGL,cardCanvas2D,safeCanvas,maxDPR:safeCanvas?1:2,effectDPR:safeCanvas?1:2,fps:safeCanvas?30:60,openingLimit:safeCanvas?6:18,treasureLimit:safeCanvas?32:128,treasurePerPack:safeCanvas?8:32,dropLimit:safeCanvas?2:4,particleLimit:safeCanvas?80:260});
  globalThis.KaikaRuntime=profile;
  document.documentElement.classList.toggle('android-canvas',safeCanvas);
})();
