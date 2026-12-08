import { test, expect } from '@playwright/test';
import { MISSING_CREDS_MSG, hasCredentials, login } from './helpers/auth.js';

test.describe('Autenticación', () => {
  test('rechaza credenciales inválidas', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('Usuario').fill('usuario_invalido_e2e');
    await page.getByLabel('Contraseña').fill('clave_incorrecta');
    await page.getByRole('button', { name: 'Iniciar Sesión' }).click();

    await expect(page.getByText('Nombre de usuario o contraseña inválidos')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Iniciar Sesión' })).toBeVisible();
  });

  test('mantiene la sesión al recargar y permite salir', async ({ page }) => {
    test.skip(!hasCredentials(), MISSING_CREDS_MSG);

    await login(page);

    await page.reload();
    await expect(page.getByRole('heading', { name: 'Inventario', level: 1 })).toBeVisible();

    await page.getByRole('button', { name: 'Salir' }).click();
    await expect(page.getByRole('button', { name: 'Iniciar Sesión' })).toBeVisible();

    await page.reload();
    await expect(page.getByRole('button', { name: 'Iniciar Sesión' })).toBeVisible();
  });
});
