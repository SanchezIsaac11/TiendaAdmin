import { expect } from '@playwright/test';

export const MISSING_CREDS_MSG =
  'Configura E2E_USER_NAME y E2E_USER_PASSWORD en frontend/.env.e2e';

export function hasCredentials() {
  return Boolean(process.env.E2E_USER_NAME && process.env.E2E_USER_PASSWORD);
}

export async function login(page) {
  await page.goto('/');
  await page.getByLabel('Usuario').fill(process.env.E2E_USER_NAME);
  await page.getByLabel('Contraseña').fill(process.env.E2E_USER_PASSWORD);
  await page.getByRole('button', { name: 'Iniciar Sesión' }).click();
  await expect(page.getByRole('heading', { name: 'Inventario', level: 1 })).toBeVisible();
}
