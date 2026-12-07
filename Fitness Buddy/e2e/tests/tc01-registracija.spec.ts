import { test, expect } from '@playwright/test';
import { newUser } from './helpers';

// TC-01: Registracija novega uporabnika (F-01)
test('TC-01 Registracija novega uporabnika', async ({ page }) => {
  const user = newUser();

  await test.step('1. Odpri aplikacijo → prijavna stran z »Create account«', async () => {
    await page.goto('/');
    await expect(
      page.getByRole('button', { name: /create account/i })
        .or(page.getByRole('link', { name: /create account/i })).first(),
    ).toBeVisible({ timeout: 60_000 });
  });

  await test.step('2. Klik »Create account« → obrazec za e-pošto, ime, geslo', async () => {
    await page.getByRole('button', { name: /create account/i })
      .or(page.getByRole('link', { name: /create account/i })).first().click();
    await expect(page.getByLabel(/e-?mail/i)).toBeVisible();
    await expect(page.getByLabel(/^name$/i)).toBeVisible();
    await expect(page.getByLabel(/password/i)).toBeVisible();
  });

  await test.step('3. Vnesi podatke in potrdi → brez napak', async () => {
    await page.getByLabel(/e-?mail/i).fill(user.email);
    await page.getByLabel(/^name$/i).fill(user.name);
    await page.getByLabel(/password/i).fill(user.password);
    await page.getByRole('button', { name: /create account/i }).last().click();
  });

  await test.step('4. Odpre se stran Today', async () => {
    await expect(page.getByTitle(user.email)).toBeVisible({ timeout: 60_000 });
    await expect(page.getByRole('link', { name: 'Today', exact: true }).first()).toBeVisible();
    await expect(page).toHaveURL(/\/$/);
  });

  await test.step('5. Avatar s črko »T« in e-pošto v naslovu', async () => {
    await expect(page.getByTitle(user.email)).toHaveText('T');
  });

  await test.step('6. Osvežitev → uporabnik ostane prijavljen', async () => {
    await page.reload();
    await expect(page.getByTitle(user.email)).toBeVisible({ timeout: 30_000 });
    await expect(page.getByRole('button', { name: /create account/i })).toHaveCount(0);
  });
  // Čiščenje: vsak test uporablja unikaten račun; brisanje računa v aplikaciji ni na voljo (glej TC-01 postpogoji).
});
