const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const read = (file) => fs.readFileSync(__dirname + "/../" + file, "utf8");

function render(page, language = "es") {
  const root = { dataset: {} },
    media = {
      matches: false,
      addEventListener(_, f) {
        this.update = f;
      },
    };
  const nodes = {};
  function $(id) {
    return (nodes[id] ??= { setAttribute() {}, addEventListener() {} });
  }
  const context = vm.createContext({
    $,
    language,
    L: (es, en) => (language === "en" ? en : es),
    document: {
      documentElement: root,
      body: { dataset: { page }, insertAdjacentHTML() {} },
      getElementById: $,
    },
    matchMedia: () => media,
    addEventListener() {},
  });
  for (const file of ["layout.js", "navigation.js"])
    vm.runInContext(read(file), context);
  return { root, media, $, applyAge: context.applyAge };
}
test("only an explicit age range selects a visual band", () => {
  const {root,applyAge}=render("inicio");
  for(const range of ['7-8','9-10','11-12','13-14',null,7,'','other']) {
    applyAge(range);
    assert.equal(root.dataset.ageBand, ['7-8','9-10','11-12','13-14'].includes(range)?range:'auto');
  }
});
test("motion preference changes are reflected without reloading", () => {
  const { root, media } = render("inicio");
  assert.equal(root.dataset.reducedMotion, "false");
  media.matches = true;
  media.update();
  assert.equal(root.dataset.reducedMotion, "true");
});
test("both languages expose five tabs, three groups and twelve distinct destinations", () => {
  for (const lang of ["es", "en"]) {
    const { $ } = render("categorias", lang);
    const html = $("directory").innerHTML;
    assert.equal($("tabs").innerHTML.match(/<a /g).length, 5);
    assert.equal(html.match(/<section /g).length, 3);
    const keys = Array.from(
      html.matchAll(/href="\.\.\/([a-z]+)\/index.html"/g),
      (m) => m[1],
    );
    assert.equal(keys.length, 12);
    assert.equal(new Set(keys).size, 12);
    for (const key of keys)
      assert.ok(read(key + "/index.html").includes('data-page="' + key + '"'));
  }
});
