const gradeBands=[
 {min:0,name:'普通',slots:1},
 {min:506,name:'高级',slots:2},
 {min:540,name:'稀有',slots:3},
 {min:580,name:'传说',slots:4},
 {min:680,name:'棱彩',slots:5}
];
const specialGrade={name:'特殊',slots:3,key:'special'};
const recruitmentGradeOptions=[...gradeBands,specialGrade];
// 这些物种的进化前身必须是地区形态；普通形态无法沿相应分支进化。
const regionalOnlyEvolutions=new Set([862,863,864,865,866,867,903,904,980]);
const gradeChildren=new Map(species.map(p=>[p.id,[]]));
for(const p of species) if(p.parent) gradeChildren.get(p.parent).push(p);
function finalForms(p){
 const next=gradeChildren.get(p.id).filter(child=>!regionalOnlyEvolutions.has(child.id));
 return next.length?next.flatMap(finalForms):[p];
}
const recruitmentGrades=new Map();
const gradeDetails=new Map();
function statTotal(p){return baseProfiles[p.id][0].reduce((sum,n)=>sum+n,0)}
for(const p of species.filter(p=>p.gen===1)){
 const finals=finalForms(p);
 const score=Math.max(...finals.map(statTotal));
 const best=finals.filter(f=>statTotal(f)===score);
 const band=p.id===132?specialGrade:gradeBands.findLast(b=>score>=b.min);
 recruitmentGrades.set(p.id,band.name);
 gradeDetails.set(p.id,{score,best,band});
}

function gradeBadge(p){
 const band=gradeDetails.get(p.id)?.band;
 if(!band)return '';
 return '<span class="dex-grade rank-'+(band.key??band.slots)+'" aria-label="招募品质：'+band.name+'"><i aria-hidden="true">'+'▪'.repeat(band.slots)+'</i>'+band.name+'</span>';
}

function familyGradeBadges(group){
 const examples=new Map();
 for(const p of group){
  const band=gradeDetails.get(p.id)?.band;
  if(band)examples.set(band,p);
 }
 return recruitmentGradeOptions.filter(band=>examples.has(band)).map(band=>gradeBadge(examples.get(band))).join('');
}
