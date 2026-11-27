// Times are simulation seconds, so pausing and seeking preserve the lighting frame.
function sunlightLevel(age, sinceEnd) {
  function ease(t) {
    t=Math.max(0,Math.min(1,t));
    return t*t*(3-2*t);
  }
  return ease((age-.20)/.95)*(1-ease(sinceEnd/.60));
}
