import { test, expect } from '@playwright/test';
import { newUser, registerUser, goTo, statCard, todayISO, accessToken, apiUrl } from './helpers';

// TC-05: Beleženje obroka brez povezave in kasnejša sinhronizacija (F-05)
test('TC-05 Obrok brez povezave in kasnejša sinhronizacija', async ({ page, context }) => {
  const NAME = 'ZTIS_TC05_Oves';
  await registerUser(page, newUser());
  const entry = () => page.getByRole('listitem').filter({ hasText: NAME });
  const offlinePill = () => page.getByText(/Offline/);

  await test.step('Predpogoj: Service Worker aktiven, SyncPill brez »Offline«', async () => {
    await goTo(page, 'Nutrition');
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    await expect(offlinePill()).toHaveCount(0, { timeout: 30_000 });
  });

  await test.step('1. Izklop povezave → SyncPill »Offline · N queued«', async () => {
    await context.setOffline(true);
    await expect(page.getByText(/Offline · \d+ queued/)).toBeVisible({ timeout: 30_000 });
  });

  await test.step('2. Vnos obroka (Food, 400, kcal) → gumb z današnjim datumom', async () => {
    await page.getByPlaceholder('Meal (e.g. Oats & berries)').fill(NAME);
    await page.getByLabel('Type').selectOption('food');
    await page.getByLabel('Amount').fill('400');
    await page.getByLabel('Unit').selectOption('kcal');
    await expect(
      page.getByRole('button', { name: `Log food for today (${todayISO()})` }),
    ).toBeVisible();
  });

  await test.step('3. »Log food« → vnos 400 kcal, Calories total 400, Entries 1, čakajoči ≥ 1', async () => {
    await page.getByRole('button', { name: /Log food for today/ }).click();
    await expect(entry()).toHaveCount(1);
    await expect(entry().getByText('400 kcal').first()).toBeVisible();
    await expect(statCard(page, 'Calories total')).toContainText('400');
    await expect(statCard(page, 'Entries')).toContainText('1');
    await expect(page.getByText(/Offline · [1-9]\d* queued/)).toBeVisible();
  });

  await test.step('4. Osvežitev brez povezave → vnos še viden (lokalna shramba)', async () => {
    // Lahko razkrije pravo napako: če se stran/seja brez povezave ne obnovi, ni nujno napaka testa.
    await page.reload();
    await goTo(page, 'Nutrition');
    await expect(entry()).toHaveCount(1, { timeout: 30_000 });
  });

  await test.step('5. Vklop povezave → SyncPill ni več »Offline«', async () => {
    await context.setOffline(false);
    await expect(offlinePill()).toHaveCount(0, { timeout: 60_000 });
  });

  await test.step('6. Profile → »Force sync« → 0 čakajočih dogodkov', async () => {
    await goTo(page, 'Profile');
    await page.getByRole('button', { name: 'Force sync' }).click();
    await expect(page.getByText(/\b0 events waiting/)).toBeVisible({ timeout: 60_000 });
  });

  await test.step('7. Nutrition → vnos natanko enkrat; strežnik ima natanko en zapis', async () => {
    await goTo(page, 'Nutrition');
    await expect(entry()).toHaveCount(1);
    const token = await accessToken(page);
    await expect
      .poll(async () => {
        const res = await page.request.get(apiUrl(page, '/nutrition'), {
          headers: { Authorization: `Bearer ${token}` },
        });
        const body = await res.json();
        return (body.items as Array<{ name: string }>).filter((m) => m.name === NAME).length;
      }, { timeout: 30_000 })
      .toBe(1);
  });

  await test.step('Čiščenje: izbriši vnos (lokalno in na strežniku)', async () => {
    await entry().getByRole('button').click();
    await expect(entry()).toHaveCount(0);
  });
});
