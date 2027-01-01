// Run with node tests/practice.cjs. No DOM, network or saved player data.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
const app=read('app.js');
const src=app.slice(app.indexOf('const shuffle'),app.indexOf('const names'))+
  read('content.js')+'\n'+app.slice(app.indexOf('const recentPractice'),app.indexOf('// Practice is ephemeral'));
const ctx={language:'es',L:(es,en)=>ctx.language==='es'?es:en};
const api=vm.runInNewContext(src+';({readingBanks,scienceBanks,skillRound,mathMap,practiceRound,makeQuestion,recentPractice})',ctx);
let issues=[],checks=0;
function validate(item,key){
 checks++;
 if(!item.text?.trim()||!item.hint?.trim()||item.choices.some(x=>!x.trim()||/NaN|undefined/.test(x))||
   new Set(item.choices).size!==item.choices.length||!item.choices.includes(item.answer))
   issues.push([key,item.text,item.choices]);
}
for(const lang of ['es','en']){
 ctx.language=lang;
 for(let g=-1;g<=12;g++){
  for(const s of ['',...api.mathMap[g+1]])for(let l=1;l<=5;l++)for(let v=0;v<4;v++){
   const round=api.skillRound(g,s,l,v);assert.equal(round.length,5);
   assert.equal(new Set(round.map(q=>q.text)).size,5,[lang,g,s,l,v,"repeated question"].join(" "));
   assert.ok(new Set(round.map(q=>q.answer)).size>1,[lang,g,s,l,v,"same answer"].join(" "));
   round.forEach(q=>validate(q,[lang,g,s,l,v]));
  }
  for(let i=0;i<10;i++)validate(api.makeQuestion('logic',g,i),['logic',g,i]);
 }
}
console.log({checks,issues:issues.length,examples:issues.slice(0,3),sizes:[api.readingBanks,api.scienceBanks].map(b=>b.map(r=>r.length))});
assert.equal(issues.length,0);
let rows=0,pairs=0;
for(const [subject,banks] of [['words',api.readingBanks],['science',api.scienceBanks]]){
  assert.equal(banks.length,7);
  for(const [idx,bank] of banks.entries()){
    assert.ok(bank.length>=10);
    const grade=[-1,0,1,3,6,9,11][idx];
    for(const [i,row] of bank.entries()){
      rows++;
      for(const lang of ['es','en']){
        ctx.language=lang;
        const choices=row[lang+'Choices'];
        assert.equal(choices.length,4,subject+' '+idx+' '+i);
        const item=api.makeQuestion(subject,grade,i);
        validate(item,[subject,grade,i,lang]);
        assert.equal(item.answer,choices[0]);
        assert.equal(item.text,row[lang]);
      }
    }
  }
}
assert.deepEqual(issues,[]);
for(const subject of ['words','science','logic'])for(const lang of ['es','en']){
  ctx.language=lang;
  for(let grade=-1;grade<=12;grade++){
    api.recentPractice.clear();
    let previous=api.practiceRound(subject,grade);
    for(let j=0;j<30;j++){
      const next=api.practiceRound(subject,grade);
      assert.equal(new Set([...previous,...next].map(q=>q.text)).size,10,subject+' '+grade+' '+lang);
      previous=next;
      pairs++;
    }
  }
}
console.log({rows,pairs,checks});
// Recompute from the visible prompt rather than reading the answer key.
let arithmetic=0;
for(const lang of ['es','en']){
  ctx.language=lang;
  for(let l=1;l<=5;l++)for(let v=0;v<4;v++){
    for(const g of [-1,0])for(const item of api.skillRound(g,'more',l,v)){
      const x=item.text.match(/★/g).length,y=item.text.match(/●/g).length;
      assert.notEqual(x,y);
      assert.ok(Math.max(x,y)<=(g<0?5:8));
      const smaller=/menos|fewer/.test(item.text);
      assert.equal(item.answer,(smaller?x<y:x>y)?'★':'●');
      arithmetic++;
    }
    for(const item of api.skillRound(1,'take',l,v)){
      const [a,b]=item.text.match(/\d+/g).map(Number);
      const expected=item.text.startsWith('?')?a+b:a-b;
      assert.ok(expected>=0&&expected<=20);
      assert.equal(Number(item.answer),expected);
      arithmetic++;
    }
  }
}
console.log({arithmetic});
