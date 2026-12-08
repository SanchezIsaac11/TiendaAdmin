import { test, expect } from '@playwright/test';

const USER_NAME = process.env.E2E_USER_NAME;
const USER_PASSWORD = process.env.E2E_USER_PASSWORD;

test('iniciar sesión, crear un producto y comprobarlo en pantalla', async ({ page }) => {
  test.skip(!USER_NAME || !USER_PASSWORD, 'Configura E2E_USER_NAME y E2E_USER_PASSWORD en frontend/.env.e2e');

  const uniqueId = Date.now().toString().slice(-9);
  const barcode = `750${uniqueId}`;
  const productName = `Producto E2E ${uniqueId}`;

  // 1. Abrir la app e iniciar sesión
  await page.goto('/');
  await page.getByLabel('Usuario').fill(USER_NAME);
  await page.getByLabel('Contraseña').fill(USER_PASSWORD);
  await page.getByRole('button', { name: 'Iniciar Sesión' }).click();

  // 2. Comprobar que cargó la vista de Inventario
  await expect(page.getByRole('heading', { name: 'Inventario' })).toBeVisible();

  // 3. Llenar el formulario de nuevo producto
  const categorySelect = page.getByLabel('Categoría');
  await expect(categorySelect.locator('option')).not.toHaveCount(1);

  await page.getByLabel('Código de Barras').fill(barcode);
  await page.getByLabel('Nombre').fill(productName);
  await categorySelect.selectOption({ index: 1 });
  await page.getByLabel('Precio ($)').fill('25.50');
  await page.getByLabel('Costo ($)').fill('15.00');
  await page.getByLabel('Stock').fill('10');

  await page.getByRole('button', { name: 'Guardar Producto' }).click();

  // 4. Comprobar resultado en pantalla
  await expect(page.getByText('Producto guardado correctamente')).toBeVisible();

  const createdRow = page.locator('#productsTableBody tr', { hasText: productName });
  await expect(createdRow).toBeVisible();
  await expect(createdRow).toContainText(barcode);
  await expect(createdRow).toContainText('$25.50');

  try {
    // 5. Recargar para confirmar persistencia real en el backend y la BD
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Inventario' })).toBeVisible();
    await expect(createdRow).toBeVisible();
  } finally {
    // 6. Limpieza para mantener aislada la BD de pruebas
    if ((await createdRow.count()) > 0) {
      page.once('dialog', (dialog) => dialog.accept());
      await createdRow.getByTitle('Eliminar').click();
      await expect(createdRow).toHaveCount(0);
    }
  }
});
