import { expect, test } from '@playwright/test'
import {
  EDIT_DISH_URL,
  NEW_DISH_URL,
  openDishForm,
  setupDishFormFixture
} from './fixtures/dish-form.fixture'

test.describe('carga del formulario de platos', () => {
  test('carga la creación con los ingredientes disponibles', async ({ page }) => {
    await setupDishFormFixture(page)

    await openDishForm(page, NEW_DISH_URL)

    await expect(page).toHaveURL(NEW_DISH_URL)
    await expect(page.locator('select[name="newIngredientId"] option')).toHaveText([
      'Seleccionar ingrediente',
      'Tomate (kg)',
      'Queso (kg)',
      'Lechuga (unidad)'
    ])
  })

  test('carga la edición con el plato y los ingredientes disponibles', async ({ page }) => {
    await setupDishFormFixture(page)

    await openDishForm(page, EDIT_DISH_URL)

    await expect(page).toHaveURL(EDIT_DISH_URL)
    await expect(page.locator('input[name="name"]')).toHaveValue('Ensalada existente')
    await expect(page.locator('select[name="newIngredientId"] option')).toHaveText([
      'Seleccionar ingrediente',
      'Tomate (kg)',
      'Queso (kg)',
      'Lechuga (unidad)'
    ])
  })
})
