const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const read = file => fs.readFileSync(__dirname + '/../' + file, 'utf8');
const ctx = vm.createContext({});
vm.runInContext("const L=(es,en)=>language==='en'?en:es;" +
  read('app.js').split('const names=')[0] + read('content.js'), ctx);

// Solve from the visible prompt, independently of the generator's operands.
function solve(g, text) {
  const [x,y,z] = (text.match(/\d+/g) || []).map(Number);
  switch (g) {
    case -1: case 0: return text.match(/[★●▲■]/gu).length;
    case 1: case 2: return x+y;
    case 3: return x*y;
    case 4: return x/y;
    case 5: return (x+z)+'/'+y;
    case 6: return y/x;
    case 7: return x*y/100;
    case 8: return (z-y)/x;
    case 9: return x*z-y;
    case 10: return 'x = ±'+Math.sqrt(x);
    case 11: return Math.log2(2**y * 2**Number(text.split('^')[2].split(' ')[0]));
    case 12: {
      const c = y===undefined ? 1 : x;
      const at = y ?? x;
      return (c*(at+1)**2 - c*(at-1)**2)/2;
    }
  }
}

for (const language of ['es','en']) {
  test('Math practice, four rounds per grade in '+language, () => {
    ctx.language = language;
    for (let g=-1; g<=12; g++) {
      const rounds = new Set();
      for(let v=0; v<4; v++) {
        const items = ctx.makeMathRound(g,v);
        assert.equal(items.length,5);
        const prompts = items.map(item=>item.text);
        assert.equal(new Set(prompts).size,5);
        rounds.add(JSON.stringify(prompts));
        for(const item of items) {
          assert.equal(item.answer, String(solve(g,item.text)), item.text);
          assert.equal(item.choices.length,4);
          assert.equal(new Set(item.choices).size,4);
          assert(item.choices.includes(item.answer));
          assert(item.hint && item.explanation.startsWith(language==='es'?'¡Bien! ':'Great! '));
          assert.doesNotMatch(JSON.stringify(item), /undefined|NaN/);
        }
      }
      assert.equal(rounds.size,4);
    }
  });
}

test('All five stages have five distinct, solvable challenges in both languages', () => {
  for (let g=-1;g<=12;g++) for (let v=0;v<4;v++) for (let level=1;level<=5;level++) {
    ctx.language='es';
    const spanish=ctx.levelQuestions(g,level,v);
    ctx.language='en';
    const english=ctx.levelQuestions(g,level,v);
    for(const items of [spanish,english]) {
      assert.equal(items.length,5);
      assert.equal(new Set(items.map(x=>x.text)).size,5);
      for(const [i,item] of items.entries()) {
        assert.equal(item.answer,spanish[i].answer);
        assert.equal(new Set(item.choices).size,4);
        assert(item.choices.includes(item.answer));
        assert(item.hint && item.explanation);
        assert.doesNotMatch(JSON.stringify(item),/NaN|undefined/);
        const inverse=level===4 || (level===5 && [2,4].includes(i));
        if (g===-1) {
          const [row,question]=item.text.split('\n');
          const target=[...question].find(x=>'★●▲■'.includes(x)) || row[0];
          assert.equal(Number(item.answer),[...row].filter(x=>x===target).length);
        } else if (inverse) {
          const b=i+2, a=b+v;
          const expected=[1+(v+i)%4,b+v,10*b+a,a,a*b,a,a*(b+1),4*a,a,a,a,a,a];
          assert.equal(Number(item.answer),expected[g],item.text);
        } else {
          assert.equal(item.answer,ctx.makeMathRound(g,v)[i].answer);
        }
      }
    }
  }
});

const app=read('app.js');
vm.runInContext(app.slice(app.indexOf('function progressKey'),app.indexOf('let stage,')),ctx);
test('Progress follows each player and grade, keeping the best check through review',()=>{
  const a={grade:3,stars:8}, b={grade:3};
  for(let n=1;n<=4;n++) assert.equal(ctx.completeMath(a,n,0).level,n+1);
  assert.equal(ctx.completeMath(a,5,4).best,4);
  assert.equal(ctx.completeMath(a,2,5).level,5);
  assert.equal(ctx.completeMath(a,5,2).best,4);
  assert.equal(ctx.mathRecord(b).level,1);
  a.grade=4;
  assert.equal(ctx.mathRecord(a).best,0);
  ctx.completeMath(a,1,0);
  a.grade=3;
  assert.equal(ctx.mathRecord(a).best,4);
  assert.equal(a.stars,8);
});

test('Three skills per grade, all stages bilingual and answers independently checked',()=>{
 const map=vm.runInContext('mathMap',ctx);
 assert.equal(map.length,14);
 for(let g=-1;g<=12;g++) {
   assert.equal(new Set(map[g+1]).size,2);
   for (const id of map[g+1]) for(let v=0;v<4;v++) for(let stage=1;stage<=5;stage++) {
     for (const lang of ['es','en']) {
       ctx.language=lang;
       const items=ctx.skillRound(g,id,stage,v);
       assert.equal(new Set(items.map(q=>q.text)).size,5,id);
       items.forEach((item,i)=>{
         const b=i+2,a=b+v,x=g===0?i+1:g===1?a+8:10*a+b;
         const inverse=stage===4 || (stage===5 && (i===2||i===4));
         const pct=[10,20,25,50,75][i], w=g===5?a+10:a;
         const dot=item.text.split('\n');
         const values={
           more:[dot[0].length>dot[1]?.length?'★':'●',dot[0].length<dot[1]?.length?'★':'●'],
           next:[1+(i+v)%5,(i+v)%5],take:[x-(g===0?1+v%x:g===1?b:10+i),x],
           tens:[(g===1?a:a+10)*10+b,g===1?a:a+10],share:[a,a*b],
           area:[w*b,w],product:[(10*a+3)*b,10*a+3],border:[2*a+2*b,a],
           volume:[3*a*b,a],triangle:[a*b,2*a],temperature:[b,2*b+v],
           sale:[a*20-a*pct/5,pct],slope:[a,a*b+1],square:[g===10?a+10:a,(g===10?a+10:a)**2],
           linear:[(g===9?1:10)+(b+1)*a,b+1],growth:[(g===12?3:2)**a,a],
           log:[a,2**a],integral:[a*a,a]
         };
         assert.equal(item.answer,String(values[id][Number(inverse)]),item.text);
         assert(item.choices.includes(item.answer));
         assert.equal(item.choices.length,new Set(item.choices).size);
         assert(item.hint && item.explanation);
         assert.doesNotMatch(JSON.stringify(item),/undefined|NaN/);
       });
     }
   }
 }
});

test('New topics keep existing grade records and separate repeated skills by grade',()=>{
 const data={grade:3,mathPath:{3:{level:4,visit:3,best:0}}};
 ctx.completeMath(data,1,4,'area');
 assert.equal(ctx.mathRecord(data,'area').level,2);
 assert.equal(ctx.mathRecord(data,'share').level,1);
 assert.equal(ctx.mathRecord(data).level,4);
 data.grade=5;
 assert.equal(ctx.mathRecord(data,'area').level,1);
});
