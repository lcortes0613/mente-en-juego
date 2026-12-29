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
test('The optional check recommends the first band needing practice',()=>{
  for(let i=0;i<=4;i++)assert.equal(api.placementTier([0,1,2,3].map(n=>n!==i)),Math.min(i,3));
});
