import { expect, Page } from '@playwright/test';

export type TestUser = { email: string; name: string; password: string };

/** Nov, unikaten uporabnik za vsak test (neodvisnost testov). */
export function newUser(): TestUser {
  const stamp = `${Date.now()}-${Math.floor(Math.random() * 10_000)}`;
  return { email: `fb.test.${stamp}@example.com`, name: 'Test Uporabnik', password: 'Test1234!' };
}

export const todayISO = () => new Date().toISOString().slice(0, 10);

export function addDays(n: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/**
 * Registracija prek UI (korak iz TC-01).
 * PREVERI/PRILAGODI selektorje s `npx playwright codegen` – prijavne strani nisem videla v kodi:
 *  - gumb/povezava »Create account« (preklop na registracijo + oddaja obrazca),
 *  - polja za e-pošto, ime in geslo.
 */
export async function registerUser(page: Page, user: TestUser) {
  await page.goto('/');
  const toggle = page
    .getByRole('button', { name: /create account/i })
    .or(page.getByRole('link', { name: /create account/i }))
    .first();
  await toggle.click();

  await page.getByLabel(/e-?mail/i).fill(user.email);
  await page.getByLabel(/^name$/i).fill(user.name);
  await page.getByLabel(/password/i).fill(user.password);
  await page.getByRole('button', { name: /create account/i }).last().click();

  // Streznik na Renderu se lahko »zbuja« do ~60 s.
  await expect(page.getByTitle(user.email)).toBeVisible({ timeout: 60_000 });
}

export async function goTo(page: Page, label: string) {
  await page.getByRole('link', { name: label, exact: true }).first().click();
}

/** Kartica statistike: besedilo oznake + vrednost v isti kartici. */
export function statCard(page: Page, label: string) {
  return page.getByText(label, { exact: true }).locator('xpath=..');
}

export async function accessToken(page: Page): Promise<string> {
  const token = await page.evaluate(() => {
    try { return JSON.parse(localStorage.getItem('fb_auth') ?? 'null')?.accessToken ?? null; }
    catch { return null; }
  });
  expect(token, 'access token v localStorage (fb_auth)').toBeTruthy();
  return token as string;
}

/** Osnova URL-ja API-ja. Lokalno gre prek Vite proxyja (/api), na Renderu nastavi E2E_API_URL. */
export function apiUrl(page: Page, path: string): string {
  const base = process.env.E2E_API_URL ?? `${new URL(page.url()).origin}/api`;
  return `${base}${path}`;
}
