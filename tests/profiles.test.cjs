const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const source = fs.readFileSync(__dirname + "/../players.js", "utf8");
const context = { document: { addEventListener() {} } };
vm.runInNewContext(source, context);
const key = "mente-profiles-v3";
function fixture(value = null) {
  const warnings = [];
  const storage = {
    value,
    getItem(k) {
      assert.equal(k, key);
      return this.value;
    },
    setItem(k, v) {
      assert.equal(k, key);
      this.value = v;
    },
  };
  const tab = (locks) =>
    context.profileSession(
      () => storage,
      locks,
      { stars: 2, rounds: 1, grade: 4, focus: false },
      (reason) => warnings.push(reason),
    );
  return { storage, tab, warnings };
}
test("migration uses existing progress and preserves extra fields", () => {
  const { tab } = fixture();
  const a = tab();
  a.store.players[0].data.extra = 7;
  assert.ok(a.save());
  const b = tab();
  assert.equal(b.store.players[0].data.extra, 7);
  assert.equal(b.store.players[0].data.stars, 2);
});
test("outdated grade change cannot overwrite newer stars", () => {
  const { tab, storage, warnings } = fixture();
  tab().save();
  const a = tab(),
    b = tab();
  b.store.players[0].data.stars = 9;
  b.save();
  const before = storage.value;
  a.store.players[0].data.grade = 6;
  assert.equal(a.save(), false);
  assert.equal(storage.value, before);
  assert.deepEqual(warnings, ["conflict"]);
});
test("a queued save rechecks storage after obtaining the lock", async () => {
  const { tab, storage } = fixture();
  tab().save();
  let commit;
  const a = tab({
    request: (name, fn) =>
      new Promise((resolve) => {
        commit = () => resolve(fn());
      }),
  });
  const pending = a.save();
  storage.value = null;
  commit();
  assert.equal(await pending, false);
  assert.equal(storage.value, null);
});
test("invalid JSON and invalid profiles are preserved byte for byte", () => {
  for (const raw of [
    "",
    "null",
    "{broken",
    "{}",
    '{"players":[null]}',
    '{"players":[]}',
    '{"players":[{"id":"X","data":{}}],"active":"X"}',
  ]) {
    const { tab, storage, warnings } = fixture(raw);
    const a = tab();
    assert.equal(a.save(), false);
    assert.equal(storage.value, raw);
    assert.deepEqual(warnings, ["invalid"]);
  }
});
test("quota failure preserves the previous snapshot", () => {
  const { tab, storage, warnings } = fixture();
  tab().save();
  const before = storage.value;
  const a = tab();
  storage.setItem = () => {
    throw Error("quota");
  };
  a.store.players[0].data.stars++;
  assert.equal(a.save(), false);
  assert.equal(storage.value, before);
  assert.deepEqual(warnings, ["unavailable"]);
});
test("failed reads do not initialize a replacement profile", () => {
  const { tab, storage, warnings } = fixture("unreadable");
  storage.getItem = () => {
    throw Error("blocked");
  };
  assert.equal(tab().save(), false);
  assert.equal(storage.value, "unreadable");
  assert.deepEqual(warnings, ["unavailable"]);
});
test("two players retain distinct progress across a reload", () => {
  const { tab } = fixture();
  const a = tab();
  a.store.players.push({
    id: "second",
    name: "Test 2",
    avatar: "B",
    data: { grade: 2, stars: 0, rounds: 0, focus: true },
  });
  a.store.active = "second";
  assert.ok(a.save());
  const b = tab();
  b.store.players[1].data.stars = 8;
  assert.ok(b.save());
  const c = tab();
  assert.equal(c.store.active, "second");
  assert.equal(c.store.players[0].data.stars, 2);
  assert.equal(c.store.players[1].data.stars, 8);
});
test("duplicate IDs and missing active player block writes", () => {
  for (const change of [
    (s) => s.players.push({ ...s.players[0] }),
    (s) => (s.active = "missing"),
  ]) {
    const s = fixture().tab().store;
    change(s);
    const raw = JSON.stringify(s);
    const { tab, storage, warnings } = fixture(raw);
    assert.equal(tab().save(), false);
    assert.equal(storage.value, raw);
    assert.deepEqual(warnings, ["invalid"]);
  }
});
test("lock refusal does not fall back to an unprotected write", async () => {
  const { tab, storage, warnings } = fixture();
  const a = tab({
    request: async () => {
      throw Error("denied");
    },
  });
  assert.equal(await a.save(), false);
  assert.equal(storage.value, null);
  assert.deepEqual(warnings, ["unavailable"]);
});

test("Only damaged records can be restored, after archiving the original",async()=>{
  const data=new Map([[key,"broken"]]);
  const db={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
  const open=()=>context.profileSession(()=>db,null,{},()=>{});
  const session=open();
  const good=JSON.stringify(fixture().tab().store);
  assert.equal(await session.recover('{}'),false);
  assert.equal(data.size,1);
  assert.equal(await session.recover(good),true);
  assert.equal(data.get(key),good);
  assert([...data.values()].includes('broken'));
  assert.equal(await open().recover(good),false);
  assert.equal(await session.recover(good),false);
});

test("Module snapshots reject corruption, stale tabs and unavailable locks",async()=>{
  for(const name of ['mente-learning-v31','mente-worlds-42','mente-assessments-45','mente-coding-v41','mente-code-studio-45','mente-game-center-44','mente-arcade-worlds-43','mente-language-stories-45','mente-anatomy-45']){
    let raw=null;
    const db={getItem:()=>raw,setItem:(_,s)=>{raw=s;}};
    const open=locks=>context.moduleStore(name,context.recordObject,()=>db,locks,()=>{});
    const first=open(null),stale=open(null);
    first.data.user={total:1};
    assert(await first.save());
    const before=raw;
    assert.equal(await stale.save(),false);
    assert.equal(await open({request:()=>Promise.reject(Error())}).save(),false);
    assert.equal(raw,before);
    for(const invalid of ['{','[]','{"user":null}']){
      raw=invalid;
      assert.equal(await open(null).save(),false);
      assert.equal(raw,invalid);
    }
  }
});

test('Erasure covers known stores and profile archives, never the whole origin',()=>{
  const names=['mente-en-juego-v1','mente-profiles-v3','mente-profiles-v3-recovery-1234',
    'mente-language','mente-learning-v31','mente-worlds-42','mente-arcade-worlds-43',
    'mente-game-center-44','mente-coding-v41','mente-code-studio-45','mente-learning-45',
    'mente-language-stories-45','mente-anatomy-45','mente-assessments-45',
    'mente-creative32-abc','mente-creative32-xyz','unrelated','mente-other'];
  const db={get length(){return names.length;},key:i=>names[i],removeItem:k=>names.splice(names.indexOf(k),1)};
  assert.equal(context.eraseLocalData(db),true);
  assert.deepEqual(names,['unrelated','mente-other']);
});
test('Portfolio arrays preserve their original format and reject stale saves',async()=>{
  let raw='[]';
  const db={getItem:()=>raw,setItem:(_,value)=>{raw=value;}};
  const open=()=>context.moduleStore('mente-creative32-demo',context.recordObject,()=>db,null,()=>{},true);
  const a=open(),b=open();
  a.data.push({id:'art'});
  assert(await a.save());
  assert.equal(await b.save(),false);
  assert.equal(raw,'[{"id":"art"}]');
  raw='{}';
  assert.equal(await open().save(),false);
  assert.equal(raw,'{}');
});
