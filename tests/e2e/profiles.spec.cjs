const { test, expect } = require('@playwright/test');
const key = 'mente-profiles-v3';
async function snapshot(page) {
  return page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
}
for (const lang of ['es','en']) {
  test('profiles retain separate counters and focus preferences: '+lang, async ({page}) => {
    await page.addInitScript(({key,lang}) => {
      localStorage.setItem('mente-language',lang);
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({
        active:'original', players:[{id:'original',name:'QA Original',avatar:'🦊',
          data:{stars:7,rounds:3,grade:3,focus:false}}]
      }));
    }, {key,lang});
    await page.goto('./');
    await page.locator('#player-name').click();
    const select = page.getByRole('combobox',{name:lang==='es'?'Jugador':'Player',exact:true});
    await expect(select).toBeVisible();
    await expect(page.locator('#stars')).toHaveText('7');
    await page.getByRole('textbox',{name:lang==='es'?'Apodo nuevo':'New nickname'}).fill('QA Second');
    await page.getByRole('button',{name:lang==='es'?'Crear jugador':'Add player',exact:true}).click();
    await expect(page.locator('#player-name')).toContainText('QA Second');
    await expect(page.locator('#stars')).toHaveText('0');
    await expect(page.locator('#rounds')).toHaveText('0');
    await expect.poll(async()=> (await snapshot(page)).players.length).toBe(2);
    const second = (await snapshot(page)).active;
    await page.locator('#focus').click();
    await expect.poll(async()=> (await snapshot(page)).players.find(p=>p.id===second).data.focus).toBe(true);
    await page.reload();
    await expect(page.locator('#player-name')).toContainText('QA Second');
    await expect(page.locator('#focus')).toHaveAttribute('aria-pressed','true');
    await select.selectOption('original');
    await expect(page.locator('#stars')).toHaveText('7');
    await expect(page.locator('#rounds')).toHaveText('3');
    await expect(page.locator('#focus')).toHaveAttribute('aria-pressed','false');
    await expect.poll(async()=> (await snapshot(page)).active).toBe('original');
    await select.selectOption(second);
    await expect(page.locator('#stars')).toHaveText('0');
    await expect(page.locator('#focus')).toHaveAttribute('aria-pressed','true');
    await expect.poll(async()=> (await snapshot(page)).active).toBe(second);
  });
}
