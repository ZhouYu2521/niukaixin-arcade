import {PARTS} from './original-rig-parts.js';

export const DEFAULT_LAYER_ORDER=PARTS.toSorted((a,b)=>b.z-a.z).map(p=>p.id);
const known=new Set(DEFAULT_LAYER_ORDER);

// The editor and saved files use front-to-back order; Canvas paints in reverse.
export function normalizeLayers(value={}) {
 const input=Array.isArray(value?.layerOrder)?value.layerOrder:[];
 const layerOrder=[...new Set(input.filter(id=>known.has(id)))];
 for(const id of DEFAULT_LAYER_ORDER)if(!layerOrder.includes(id))layerOrder.push(id);
 const hiddenLayers=[...new Set((Array.isArray(value?.hiddenLayers)?value.hiddenLayers:[]).filter(id=>known.has(id)))];
 const repairedLayers=[...new Set((Array.isArray(value?.repairedLayers)?value.repairedLayers:[]).filter(id=>known.has(id)))];
 return {layerOrder,hiddenLayers,repairedLayers};
}

export function moveLayer(order,id,targetIndex) {
 const from=order.indexOf(id);if(from<0)return [...order];
 const next=order.filter(item=>item!==id);
 next.splice(Math.max(0,Math.min(next.length,targetIndex)),0,id);
 return next;
}

export function dropLayer(order,id,targetId,after=false) {
 if(id===targetId||!order.includes(id)||!order.includes(targetId))return [...order];
 const next=order.filter(item=>item!==id),index=next.indexOf(targetId)+(after?1:0);
 next.splice(index,0,id);return next;
}

export function layerNodes(nodes,layerOrder=DEFAULT_LAYER_ORDER,hiddenLayers=[]) {
 const state=normalizeLayers({layerOrder,hiddenLayers});
 const rank=new Map(state.layerOrder.map((id,i)=>[id,i])),hidden=new Set(state.hiddenLayers);
 return nodes.filter(n=>n.part&&!hidden.has(n.part)).toSorted((a,b)=>rank.get(b.part)-rank.get(a.part));
}

export function layerFile(state) {
 return {format:'neon-circuit-layer-order',version:1,character:'ronin',orderDirection:'front-to-back',...normalizeLayers(state)};
}

export function parseLayerFile(data) {
 if(!data||data.character!=='ronin'||!Array.isArray(data.layerOrder)||!data.layerOrder.length||data.layerOrder.some(id=>!known.has(id))||new Set(data.layerOrder).size!==data.layerOrder.length)throw Error('请选择有效的浪人图层顺序 JSON 文件');
 return normalizeLayers(data);
}
