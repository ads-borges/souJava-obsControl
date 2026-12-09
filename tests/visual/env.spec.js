const {test, expect} = require('@playwright/test');

test('API Key no painel: somente status do servidor e fallback manual', async ({page}) => {
    const base = 'http://127.0.0.1:3138';
    let configured = true;
    await page.route('**/api/youtube/config', route => route.fulfill({json: {apiKeyConfigured: configured, oauthConfigured: false, authorized: false}}));
    let payload;
    await page.route('**/api/youtube/connect', route => {
        payload = route.request().postDataJSON();
        return route.fulfill({json: {ok: true}});
    });
    await page.goto(base);
    await expect(page.locator('#apiKeyStatus')).toBeVisible();
    await expect(page.locator('#apiKeyStatus')).toHaveText('API Key configurada no servidor');
    await expect(page.locator('#liveKey')).toBeDisabled();
    await expect(page.locator('#liveKey')).toHaveValue('');
    await page.locator('#liveVideo').fill('abcdefghijk');
    await page.locator('#liveConnect').click();
    await expect.poll(() => payload).toEqual({video: 'abcdefghijk', key: '', method: 'key'});
    configured = false;
    await page.reload();
    await expect(page.locator('#apiKeyStatus')).toBeHidden();
    await expect(page.locator('#liveKey')).toBeEnabled();
    await page.locator('#liveKey').fill('fake-manual-key');
    await page.locator('#liveConnect').click();
    await expect.poll(() => payload?.key).toBe('fake-manual-key');
    await expect(page.locator('#liveKey')).toHaveValue('');
});
