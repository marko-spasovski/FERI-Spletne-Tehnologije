import { test, expect } from '@playwright/test';
import { newUser, registerUser, goTo } from './helpers';

// TC-02: Dodajanje navade in označevanje za danes (F-02)
test('TC-02 Dodajanje navade in označevanje za danes', async ({ page }) => {
  const NAME = 'ZTIS_TC02_Voda';
  await registerUser(page, newUser()); // predpogoj: prijavljen nov uporabnik
  const item = () => page.getByRole('listitem').filter({ hasText: NAME });

  await test.step('1. »Habits« → naslov, zavihka, prazno stanje', async () => {
    await goTo(page, 'Habits');
    await expect(page.getByRole('heading', { name: 'Habits & Goals' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Goals', exact: true }).last()).toBeVisible();
    await expect(page.getByText('No habits yet. Add one to start a streak.')).toBeVisible();
  });

  await test.step('2. Vnos imena v polje', async () => {
    const input = page.getByPlaceholder('New habit (e.g. 8h sleep)');
    await input.fill(NAME);
    await expect(input).toHaveValue(NAME);
  });

  await test.step('3. »Add habit« → v seznamu, streak 0 days, ✓ neobarvan', async () => {
    await page.getByRole('button', { name: 'Add habit' }).click();
    await expect(item()).toHaveCount(1);
    await expect(page.getByPlaceholder('New habit (e.g. 8h sleep)')).toHaveValue('');
    await expect(item().getByText(/streak · 0 days/)).toBeVisible();
    await expect(item().getByRole('button').first()).not.toHaveClass(/\bbg-primary\b/);
  });

  await test.step('4. Klik ✓ → obarvan, streak 1 day', async () => {
    await item().getByRole('button').first().click();
    await expect(item().getByText(/streak · 1 day\b/)).toBeVisible();
    await expect(item().getByRole('button').first()).toHaveClass(/\bbg-primary\b/);
  });

  await test.step('5. Osvežitev → navada, ✓ in streak ohranjeni', async () => {
    await page.reload();
    await goTo(page, 'Habits');
    await expect(item()).toHaveCount(1);
    await expect(item().getByText(/streak · 1 day\b/)).toBeVisible();
    await expect(item().getByRole('button').first()).toHaveClass(/\bbg-primary\b/);
  });

  await test.step('6. Ponoven klik ✓ → oznaka odstranjena, streak 0 days', async () => {
    await item().getByRole('button').first().click();
    await expect(item().getByText(/streak · 0 days/)).toBeVisible();
    await expect(item().getByRole('button').first()).not.toHaveClass(/\bbg-primary\b/);
  });

  await test.step('Čiščenje: izbriši navado', async () => {
    await item().getByRole('button').last().click();
    await expect(item()).toHaveCount(0);
  });
});
