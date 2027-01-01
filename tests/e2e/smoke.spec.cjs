const { test, expect } = require('@playwright/test');

for (const language of ['es', 'en']) {
  test('home loads and learning/adventures open: ' + language, async ({ page }) => {
    await page.addInitScript(lang => localStorage.setItem('mente-language', lang), language);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('./');
    await expect(page.locator('html')).toHaveAttribute('lang', language);
    await expect(page.locator('#intro h1')).toBeVisible();
    await expect(page.locator('body')).not.toHaveClass(/starting/);
    for (const route of ['categorias/', 'juegos/', 'habitacion/']) {
      const response = await page.goto('./' + route);
      expect(response.ok()).toBeTruthy();
      await expect(page.locator('body')).not.toHaveClass(/starting/);
      await expect(page.locator('html')).toHaveAttribute('lang', language);
      await page.reload();
      await expect(page.locator('body')).not.toHaveClass(/starting/);
    }
    expect(errors).toEqual([]);
  });
}
