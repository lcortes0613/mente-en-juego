const test=require('node:test'), assert=require('node:assert/strict');
const vm=require('node:vm'), fs=require('node:fs');
const api={};
vm.runInNewContext(fs.readFileSync(__dirname+'/../content.js','utf8'),api);
test('Legacy profiles retain bank IDs and stars, without an inferred age',()=>{
  for(let grade=-1;grade<=12;grade++){
    const player={grade,stars:9,mathPath:{[grade]:{level:3}}};
    for(const subject of ['words','logic','science','math']) assert.equal(api.trackFor(player,subject),grade);
    assert.equal(player.ageRange,undefined);
    player.tracks=Object.fromEntries(['logic','words','science'].map(s=>[s,api.trackFor(player,s)]));
    api.setTrack(player,'math',9);
    api.setTrack(player,'words',-1);
    for(const range of ['7-8','9-10','11-12','13-14','']){
      player.ageRange=range;
      assert.equal(api.trackFor(player,'words'),-1);
      assert.equal(api.trackFor(player,'science'),grade);
      assert.equal(api.trackFor(player,'logic'),grade);
      assert.equal(api.trackFor(player,'math'),9);
      assert.equal(player.mathPath[grade].level,3);
      assert.equal(player.stars,9);
    }
  }
});
test('All 16 outcomes stop early or finish at Advanced, never Expert',()=>{
  const counts=[0,0,0];
  for(let mask=0;mask<16;mask++){
    const answers=[];
    let tier=api.placementTier(answers);
    for(let i=0;i<4 && tier===null;i++){
      answers.push(Boolean(mask & (1<<i)));
      tier=api.placementTier(answers);
    }
    const expected=(mask&3)!==3 ? 0 : mask===15 ? 2 : 1;
    assert.equal(tier,expected);
    assert.equal(answers.length, Math.min(4, 1+[0,1,2,3,4].find(i=>!(mask&(1<<i)))));
    counts[tier]++;
  }
  assert.deepEqual(counts,[12,3,1]);
});
test('Exhaustive guessing model for four equiprobable choices',()=>{
  const counts=[0,0,0];
  for(let path=0;path<256;path++){
    const results=[0,2,4,6].map(shift=>((path>>shift)&3)===0);
    counts[api.placementTier(results)]++;
  }
  assert.deepEqual(counts,[240,15,1]);
});
