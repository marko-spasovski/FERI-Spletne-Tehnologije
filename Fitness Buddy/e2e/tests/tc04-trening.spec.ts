import { test, expect } from '@playwright/test';
import { newUser, registerUser, goTo, statCard, todayISO, addDays } from './helpers';

// TC-04: Beleženje treninga in statistika (F-04)
test('TC-04 Beleženje treninga in statistika', async ({ page }) => {
  const NAME = 'ZTIS_TC04_Bench';
  await registerUser(page, newUser());
  const entry = () => page.getByRole('listitem').filter({ hasText: NAME });

  await test.step('1. »Workouts« → Sessions 0, Total minutes 0, Avg duration 0, prazno stanje', async () => {
    await goTo(page, 'Workouts');
    await expect(statCard(page, 'Sessions')).toContainText('0');
    await expect(statCard(page, 'Total minutes')).toContainText('0');
    await expect(statCard(page, 'Avg duration')).toContainText('0');
    await expect(page.getByText('No workouts yet. Log your first session above.')).toBeVisible();
  });

  await test.step('2. Vnos: ime, Sets 3, Reps 10, Min 45; gumb z današnjim datumom', async () => {
    await page.getByPlaceholder('Exercise (e.g. Bench press)').fill(NAME);
    await page.getByLabel('Sets').fill('3');
    await page.getByLabel('Reps').fill('10');
    await page.getByLabel('Min').fill('45');
    await expect(page.getByLabel('Sets')).toHaveValue('3');
    await expect(page.getByLabel('Reps')).toHaveValue('10');
    await expect(page.getByLabel('Min')).toHaveValue('45');
    await expect(
      page.getByRole('button', { name: `Log workout for today (${todayISO()})` }),
    ).toBeVisible();
  });

  await test.step('3. »Log workout« → vnos 3×10 · 45min · datum, polje izpraznjeno', async () => {
    await page.getByRole('button', { name: /Log workout for today/ }).click();
    await expect(entry()).toHaveCount(1);
    await expect(entry().getByText(`3×10 · 45min · ${todayISO()}`)).toBeVisible();
    await expect(page.getByPlaceholder('Exercise (e.g. Bench press)')).toHaveValue('');
  });

  await test.step('4. Statistika: 1 / 45 min / 45 min', async () => {
    await expect(statCard(page, 'Sessions')).toContainText('1');
    await expect(statCard(page, 'Total minutes')).toContainText('45');
    await expect(statCard(page, 'Avg duration')).toContainText('45');
  });

  await test.step('5. Filter »Today« → vnos viden; včerajšnji datum → »No workouts on …«', async () => {
    await page.getByRole('button', { name: 'Today', exact: true }).click();
    await expect(entry()).toHaveCount(1);
    const yesterday = addDays(-1);
    await page.locator('input[type="date"]').fill(yesterday);
    await expect(page.getByText(`No workouts on ${yesterday}.`)).toBeVisible();
    await page.getByRole('button', { name: 'All', exact: true }).click();
  });

  await test.step('6. Osvežitev → trening in statistika nespremenjena', async () => {
    await page.reload();
    await goTo(page, 'Workouts');
    await expect(entry()).toHaveCount(1);
    await expect(statCard(page, 'Sessions')).toContainText('1');
    await expect(statCard(page, 'Total minutes')).toContainText('45');
  });

  await test.step('Čiščenje: izbriši vnos → kartice 0', async () => {
    await entry().getByRole('button').click();
    await expect(entry()).toHaveCount(0);
    await expect(statCard(page, 'Sessions')).toContainText('0');
  });
});
