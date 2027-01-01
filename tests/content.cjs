const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx={Math,language:'es'};vm.createContext(ctx);
vm.runInContext("const L=(es,en)=>language==='en'?en:es;"+fs.readFileSync(__dirname+'/../app.js','utf8').split('const names=')[0]+fs.readFileSync(__dirname+'/../content.js','utf8'),ctx);
let checks=0;for(const language of ['es','en']){ctx.language=language;for(let grade=-1;grade<=12;grade++)for(const game of ['math','logic','words','science'])for(let i=0;i<5;i++){const question=vm.runInContext(`makeQuestion('${game}',${grade},${i})`,ctx);assert.equal(question.choices.length,4);assert.equal(new Set(question.choices).size,4);assert(question.choices.includes(question.answer));assert(question.text&&question.hint);assert(!/undefined|NaN/.test(JSON.stringify(question)));checks++;}}
// Independent answer checks for the math progression.
for(let i=0;i<5;i++){const a=i+2,b=i%3+2;const expected=[i%5+1,b+1,a+4+b,11*(a+b),a*b,a,`3/${a+2}`,a,a*5,a,b*a-a,`x = ±${a}`,a+b,2*a];for(let g=-1;g<=12;g++)assert.equal(vm.runInContext(`makeQuestion('math',${g},${i}).answer`,ctx),String(expected[g+1]));}
console.log(`${checks} bilingual questions validated across 14 grades and 4 games; math answers checked independently.`);

