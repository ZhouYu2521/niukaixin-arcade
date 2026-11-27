// Fetch the logic and sprite bundle concurrently. Original URLs remain the fallback.
(async function startBattle() {
  const loadScript = url => {
    const script = document.createElement('script');
    script.src = url;
    document.body.append(script);
  };
  if (!window.DecompressionStream) return loadScript('run.js');
  async function unpack(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error(path);
    return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).blob();
  }
  try {
    const [code, resources] = await Promise.all([unpack('run.js.gz'), unpack('resources.gz').catch(()=>null)]);
    if (resources) {
      const indexSize = new DataView(await resources.slice(0,4).arrayBuffer()).getUint32(0,true);
      const start = 4 + indexSize;
      const entries = JSON.parse(await resources.slice(4,start).text());
      const index = new Map(entries.map(([path,offset,length])=>[path,[offset,length]]));
      const urls = new Map();
      const mime = {png:'image/png',json:'application/json',fnt:'text/plain',xml:'text/xml'};
      window.battleResourceURL = path => {
        if (typeof path!=='string' || !path.startsWith('/')) return path;
        const range=index.get(path);
        if (!range) return path;
        if (!urls.has(path)) urls.set(path, URL.createObjectURL(resources.slice(start+range[0],start+range[0]+range[1],mime[path.split('.').pop()])));
        return urls.get(path);
      };
    }
    const scriptURL = URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
    loadScript(scriptURL);
  } catch {
    loadScript('run.js');
  }
})();
