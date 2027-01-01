const { test, expect } = require('@playwright/test');
test('a completed challenge cannot award a second star after reload', async ({page}) => {
  await page.goto('./materias/');
  const game = page.locator('[data-game="logic"]');
  await game.click();
  const question = page.locator('#question');
  const next = page.locator('#next');
  const stars = page.locator('#stars');
  await expect(question).toBeFocused();
  const initial = Number(await stars.textContent());
  const answers = page.locator('#answers button');
  // Try the available options until the challenge is completed.
  const count = await answers.count();
  for(let i=0;i<count;i++){
    if(await next.isVisible()) break;
    await answers.nth(i).click();
  }
  await expect(next).toBeVisible();
  await expect(next).toBeFocused();
  await expect(stars).toHaveText(String(initial+1));
  await expect.poll(()=>page.evaluate(()=>{
    const s=JSON.parse(localStorage.getItem('mente-profiles-v3'));
    return s?.players.find(p=>p.id===s.active)?.data.stars;
  })).toBe(initial+1);
  const prompt = await question.textContent();
  await page.reload();
  await game.click();
  await expect(question).toHaveText(prompt);
  await expect(next).toBeVisible();
  await expect(stars).toHaveText(String(initial+1));
  await expect(page.locator('#answers button:enabled')).toHaveCount(0);
  await next.press('Enter');
  await expect(question).toBeFocused();
  await expect(stars).toHaveText(String(initial+1));
});
