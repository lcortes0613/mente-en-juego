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
