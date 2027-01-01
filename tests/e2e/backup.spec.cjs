const {test,expect}=require('@playwright/test');
test('backup validator rejects malformed and foreign records without writes',async({page})=>{
  await page.goto('./familias/');
  await page.waitForFunction(()=>typeof parseFullBackup==='function');
  const result=await page.evaluate(()=>{
    const profiles=JSON.stringify({active:'p',players:[{id:'p',name:'QA',avatar:'🦊',data:{stars:0,rounds:0,grade:3,focus:false}}]});
    const base={format:'mente-en-juego-backup',version:1,entries:[['mente-profiles-v3',profiles],['mente-language','es']]};
    const before=JSON.stringify(Object.entries(localStorage).sort());
    const cases=[
      {...base,version:2},
      {...base,entries:[]},
      {...base,entries:[...base.entries,['foreign-key','{}']]},
      {...base,entries:[...base.entries,base.entries[0]]},
      {...base,entries:[base.entries[0],['mente-language','xx']]},
      {...base,entries:[['mente-profiles-v3','{}']]},
      {...base,entries:[...base.entries,['mente-learning-v31','{"__proto__":{}}']]}
    ];
    const rejected=cases.map(c=>{try{parseFullBackup(JSON.stringify(c));return false}catch{return true}});
    const valid=parseFullBackup(JSON.stringify(base)).size===2;
    return {valid,rejected,unchanged:before===JSON.stringify(Object.entries(localStorage).sort())};
  });
  expect(result.valid).toBe(true);
  expect(result.rejected).toEqual(Array(7).fill(true));
  expect(result.unchanged).toBe(true);
});
