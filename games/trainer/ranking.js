import {OriginalPublicLeaderboard} from './ranking-client.js';
export function showRanking(root,scope,close){
  const season=document.createElement('select'),rows=document.createElement('ol');
  season.ariaLabel='赛季';season.add(new Option('本赛季','global'));season.add(new Option('上一赛季','previous'));
  const filter=document.createElement('label');filter.className='ranking-season';
  filter.append('赛季',season);rows.className='ranking-rows';
  const status=document.createElement('p');status.role='status';
  const board=new OriginalPublicLeaderboard({now:()=>performance.now()/1000,changed:draw});
  function draw(){
    const data=board.view(scope,season.value);
    status.textContent=({loading:'读取中…',missing:'此赛季没有榜单。',error:'公共榜暂时无法连接。',ready:data.rows.length?'':'暂无成绩。'})[data.status];
    rows.replaceChildren(...data.rows.map(row=>{
      const li=document.createElement('li');li.value=row.rank;const time=Math.round(row.score/10),minutes=Math.floor(time/6000),seconds=((time%6000)/100).toFixed(2).padStart(5,'0');
      const score=scope.difficulty===undefined?Math.floor(row.score/100)+' 波':minutes+':'+seconds;
      const name=document.createElement('span'),value=document.createElement('b');
      name.textContent=row.name||'匿名玩家';value.textContent=score;
      li.append(name,value);return li;
    }));
  }
  season.onchange=draw;root.replaceChildren(filter,status,rows);draw();
  close.addEventListener('close',()=>board.destroy(),{once:true});
}
