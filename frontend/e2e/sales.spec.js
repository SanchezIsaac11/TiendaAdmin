import { test, expect } from '@playwright/test';
import { MISSING_CREDS_MSG, hasCredentials, login } from './helpers/auth.js';

test.describe('Ventas', () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!hasCredentials(), MISSING_CREDS_MSG);
    await login(page);
    await page.getByRole('button', { name: 'Historial de Ventas' }).click();
    await expect(page.getByRole('heading', { name: 'Historial de Ventas', level: 1 })).toBeVisible();
  });

  test('muestra KPIs y filtra el historial por búsqueda', async ({ page }) => {
    await expect(page.getByText('Cargando...')).toBeHidden();
    await expect(page.getByText('Ventas Totales')).toBeVisible();
    await expect(page.getByText('Tickets Emitidos')).toBeVisible();
    await expect(page.getByText('Ticket Promedio')).toBeVisible();

    const rows = page.locator('#salesTableBody tr');
    const initialCount = await rows.count();

    const search = page.getByPlaceholder('Buscar por folio o cajero...');
    await search.fill('FOLIO_INEXISTENTE_E2E');
    await expect(page.getByText('No hay ventas registradas.')).toBeVisible();

    await search.fill('');
    await expect(rows).toHaveCount(initialCount);
  });
});
