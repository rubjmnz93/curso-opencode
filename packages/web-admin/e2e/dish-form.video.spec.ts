import { expect, test, type Page } from '@playwright/test'
import {
  DISH_LIST_URL,
  NEW_DISH_URL,
  openDishForm,
  setupDishFormFixture
} from './fixtures/dish-form.fixture'

test.use({
  viewport: { width: 1280, height: 720 },
  video: 'on',
  launchOptions: { slowMo: 120 }
})

test.setTimeout(120_000)

async function pause(page: Page): Promise<void> {
  await page.waitForTimeout(900)
}

test('demostración completa de creación usando solo el teclado', async ({ page }) => {
  await setupDishFormFixture(page)
  await openDishForm(page, NEW_DISH_URL)
  await expect(page.getByRole('heading', { name: 'Nuevo plato', level: 1 })).toBeVisible()
  await pause(page)

  const name = page.getByLabel('Nombre del plato')
  await name.focus()
  await name.press('Enter')
  await expect(page.getByText('El nombre del plato es obligatorio.')).toBeVisible()
  await expect(page.getByText('El precio debe ser mayor que cero.')).toBeVisible()
  await pause(page)

  await name.pressSequentially('Ensalada solo teclado', { delay: 70 })
  await name.press('Tab')
  const price = page.getByLabel('Precio (€)')
  await expect(price).toBeFocused()
  await price.press('ControlOrMeta+A')
  await price.pressSequentially('14.75', { delay: 100 })
  await price.press('Tab')
  await expect(page.getByLabel('Categoría')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByLabel('Disponible')).toBeFocused()
  await page.keyboard.press('Tab')
  const description = page.getByLabel('Descripción (opcional)')
  await expect(description).toBeFocused()
  await description.pressSequentially('Preparada sin usar el ratón.', { delay: 50 })
  await pause(page)

  await description.press('Tab')
  const selector = page.getByLabel('Ingrediente a añadir')
  const quantity = page.getByLabel('Cantidad del ingrediente')
  const addButton = page.getByRole('button', { name: 'Añadir ingrediente' })
  await expect(selector).toBeFocused()
  await selector.press('ArrowDown')
  await selector.press('Tab')
  await expect(quantity).toBeFocused()
  await quantity.press('ControlOrMeta+A')
  await quantity.pressSequentially('2')
  await quantity.press('Tab')
  await expect(addButton).toBeFocused()
  await addButton.press('Enter')
  await expect(page.getByRole('list', { name: 'Ingredientes añadidos' })).toContainText('Tomate (kg) — 2')
  await pause(page)

  await addButton.press('Shift+Tab')
  await quantity.press('Shift+Tab')
  await selector.press('Shift+Tab')
  const removeButton = page.getByRole('button', { name: 'Eliminar Tomate (kg)' })
  await expect(removeButton).toBeFocused()
  await removeButton.press('Enter')
  await expect(page.getByRole('list', { name: 'Ingredientes añadidos' })).toHaveCount(0)
  await expect(selector).toBeFocused()
  await pause(page)

  await selector.press('ArrowDown')
  await selector.press('ArrowDown')
  await selector.press('Tab')
  await quantity.press('Tab')
  await expect(addButton).toBeFocused()
  await addButton.press('Enter')
  await expect(page.getByRole('list', { name: 'Ingredientes añadidos' })).toContainText('Queso (kg) — 1')
  await pause(page)

  await addButton.press('Tab')
  await expect(page.getByRole('link', { name: 'Cancelar' })).toBeFocused()
  await page.keyboard.press('Tab')
  const saveButton = page.getByRole('button', { name: 'Guardar', exact: true })
  await expect(saveButton).toBeFocused()
  await saveButton.press('Enter')

  await expect(page).toHaveURL(DISH_LIST_URL)
  await expect(page.locator('.dish-name').filter({ hasText: 'Ensalada solo teclado' })).toBeVisible()
  await pause(page)
})
