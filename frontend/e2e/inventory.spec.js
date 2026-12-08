import { test, expect } from '@playwright/test';
import { MISSING_CREDS_MSG, hasCredentials, login } from './helpers/auth.js';

async function createProduct(page, { barcode, name, price = '25.50', cost = '15.00', stock = '10' }) {
  const category = page.getByLabel('Categoría');
  await expect(category.locator('option')).not.toHaveCount(1);

  await page.getByLabel('Código de Barras').fill(barcode);
  await page.getByLabel('Nombre').fill(name);
  await category.selectOption({ index: 1 });
  await page.getByLabel('Precio ($)').fill(price);
  await page.getByLabel('Costo ($)').fill(cost);
  await page.getByLabel('Stock').fill(stock);
  await page.getByRole('button', { name: 'Guardar Producto' }).click();

  await expect(page.getByText('Producto guardado correctamente')).toBeVisible();
  const row = page.getByRole('row', { name: barcode });
  await expect(row).toBeVisible();
  return row;
}

async function deleteProductRow(page, row) {
  if ((await row.count()) === 0) return;
  page.once('dialog', (dialog) => dialog.accept());
  await row.getByTitle('Eliminar').click();
  await expect(row).toHaveCount(0);
}

test.describe('Inventario', () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!hasCredentials(), MISSING_CREDS_MSG);
    await login(page);
  });

  test('crea un producto y persiste al recargar', async ({ page }) => {
    const id = Date.now().toString().slice(-8);
    const barcode = `750${id}`;
    const name = `Producto E2E ${id}`;
    const row = await createProduct(page, { barcode, name });

    try {
      await expect(row).toContainText(name);
      await expect(row).toContainText('$25.50');

      await page.reload();
      await expect(row).toBeVisible();
    } finally {
      await deleteProductRow(page, row);
    }
  });

  test('edita un producto y persiste al recargar', async ({ page }) => {
    const id = Date.now().toString().slice(-8);
    const barcode = `751${id}`;
    const updatedName = `Prod Editado ${id}`;
    const row = await createProduct(page, { barcode, name: `Prod Base ${id}` });

    try {
      await row.getByTitle('Editar').click();
      await expect(page.getByRole('button', { name: 'Actualizar Producto' })).toBeVisible();
      await page.getByLabel('Nombre').fill(updatedName);
      await page.getByLabel('Precio ($)').fill('42.00');
      await page.getByRole('button', { name: 'Actualizar Producto' }).click();
      await expect(page.getByText('Producto actualizado correctamente')).toBeVisible();

      await page.reload();
      await expect(row).toContainText(updatedName);
      await expect(row).toContainText('$42.00');
    } finally {
      await deleteProductRow(page, row);
    }
  });
});
