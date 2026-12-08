import { test, expect } from '@playwright/test';
import { MISSING_CREDS_MSG, hasCredentials, login } from './helpers/auth.js';

test.describe('Cuentas', () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!hasCredentials(), MISSING_CREDS_MSG);
    await login(page);
    await page.getByRole('button', { name: 'Administrar Cuentas' }).click();
    await expect(page.getByRole('heading', { name: 'Administrar Cuentas', level: 1 })).toBeVisible();
  });

  test('crea, busca, persiste al recargar y elimina una cuenta', async ({ page }) => {
    const accountName = `e2e_${Date.now().toString().slice(-6)}`;

    await page.getByLabel('Nombre de Usuario').fill(accountName);
    await page.getByLabel('Contraseña').fill('E2ePass123');
    await page.getByLabel('Rol del Usuario').selectOption('cashier');
    await page.getByRole('button', { name: 'Crear Cuenta' }).click();
    await expect(page.getByText('Cuenta creada correctamente')).toBeVisible();

    const card = page.locator('.user-card', { hasText: accountName });
    await expect(card).toBeVisible();

    try {
      await page.getByPlaceholder('Buscar por nombre...').fill(accountName);
      await expect(card).toBeVisible();

      await page.reload();
      await page.getByRole('button', { name: 'Administrar Cuentas' }).click();
      await expect(card).toBeVisible();
    } finally {
      if ((await card.count()) > 0) {
        page.once('dialog', (dialog) => dialog.accept());
        await card.getByRole('button').click();
        await expect(card).toHaveCount(0);
      }
    }
  });
});
