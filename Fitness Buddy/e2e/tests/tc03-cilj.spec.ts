import { test, expect } from '@playwright/test';
import { newUser, registerUser, goTo, statCard, todayISO, addDays } from './helpers';

// TC-03: Ustvarjanje cilja in posodabljanje napredka (F-03)
test('TC-03 Ustvarjanje cilja in posodabljanje napredka', async ({ page }) => {
  const TITLE = 'ZTIS_TC03_Tek5km';
  await registerUser(page, newUser());
  const card = () => page.getByRole('listitem').filter({ hasText: TITLE });
  const stats = async (active: string, completed: string, overdue: string, total: string) => {
    await expect(statCard(page, 'Active')).toContainText(active);
    await expect(statCard(page, 'Completed')).toContainText(completed);
    await expect(statCard(page, 'Overdue')).toContainText(overdue);
    await expect(statCard(page, 'Total')).toContainText(total);
  };

  await test.step('1. »Goals« → kartice 0 in prazno stanje', async () => {
    await goTo(page, 'Goals');
    await stats('0', '0', '0', '0');
    await expect(page.getByText('No goals yet. Set your first one above.')).toBeVisible();
  });

  await test.step('2. Vnos naziva, Start = danes, Deadline = danes + 30 dni', async () => {
    const title = page.getByPlaceholder('Goal (e.g. Run a half marathon)');
    await title.fill(TITLE);
    await page.getByLabel('Start').fill(todayISO());
    await page.getByLabel('Deadline').fill(addDays(30));
    await expect(title).toHaveValue(TITLE);
    await expect(page.getByLabel('Start')).toHaveValue(todayISO());
    await expect(page.getByLabel('Deadline')).toHaveValue(addDays(30));
  });

  await test.step('3. »Add goal« → kartica, progress 0% · time 0%, on track, števci 1/0/0/1', async () => {
    await page.getByRole('button', { name: 'Add goal' }).click();
    await expect(card()).toHaveCount(1);
    await expect(card().getByText('progress 0% · time 0%')).toBeVisible();
    await expect(card().getByText('on track', { exact: true })).toBeVisible();
    await stats('1', '0', '0', '1');
  });

  await test.step('4. Drsnik na 50 → progress 50%, on track', async () => {
    await card().getByRole('slider').fill('50');
    await expect(card().getByText(/progress 50%/)).toBeVisible();
    await expect(card().getByText('on track', { exact: true })).toBeVisible();
  });

  await test.step('5. Osvežitev → napredek 50% ohranjen', async () => {
    await page.reload();
    await goTo(page, 'Goals');
    await expect(card()).toHaveCount(1);
    await expect(card().getByText(/progress 50%/)).toBeVisible();
  });

  await test.step('6. »Complete goal« → 100%, DONE, Active 0 / Completed 1', async () => {
    await card().getByRole('button', { name: 'Complete goal' }).click();
    await expect(card().getByText(/progress 100%/)).toBeVisible();
    await expect(card().getByText('DONE', { exact: true })).toBeVisible();
    await stats('0', '1', '0', '1');
  });

  await test.step('7. »Reopen« → 0%, DONE izgine, spet »Complete goal«', async () => {
    await card().getByRole('button', { name: 'Reopen' }).click();
    await expect(card().getByText(/progress 0%/)).toBeVisible();
    await expect(card().getByText('DONE', { exact: true })).toHaveCount(0);
    await expect(card().getByRole('button', { name: 'Complete goal' })).toBeVisible();
  });

  await test.step('Čiščenje: izbriši cilj', async () => {
    await card().getByRole('button').first().click(); // koš je prvi gumb na kartici
    await expect(card()).toHaveCount(0);
  });
});
