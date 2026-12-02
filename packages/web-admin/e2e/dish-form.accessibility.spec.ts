import { expect, test, type Page } from '@playwright/test'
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

async function expectFormSemantics(page: Page, title: string): Promise<void> {
  await expect(page.getByRole('heading', { name: title, level: 1 })).toBeVisible()
  await expect(page.getByRole('form', { name: title })).toBeVisible()
  await expect(page.getByLabel('Nombre del plato')).toBeVisible()
  await expect(page.getByLabel('Precio (€)')).toBeVisible()
  await expect(page.getByLabel('Categoría')).toBeVisible()
  await expect(page.getByLabel('Disponible')).toBeVisible()
  await expect(page.getByLabel('Descripción (opcional)')).toBeVisible()
  await expect(page.getByRole('group', { name: 'Ingredientes del plato' })).toBeVisible()
  await expect(page.getByLabel('Ingrediente a añadir')).toBeVisible()
  await expect(page.getByLabel('Cantidad del ingrediente')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Volver al listado de platos' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Cancelar' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Añadir ingrediente' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Guardar', exact: true })).toBeVisible()
}

test.describe('semántica del formulario de platos', () => {
  test('semántica accesible en creación', async ({ page }) => {
    await setupDishFormFixture(page)
    await openDishForm(page, NEW_DISH_URL)

    await expectFormSemantics(page, 'Nuevo plato')
  })

  test('semántica accesible en edición', async ({ page }) => {
    await setupDishFormFixture(page)
    await openDishForm(page, EDIT_DISH_URL)

    await expectFormSemantics(page, 'Editar plato')
    await expect(page.getByLabel('Nombre del plato')).toHaveValue('Ensalada existente')
    await expect(page.getByLabel('Precio (€)')).toHaveValue('9.5')
    await expect(page.getByLabel('Categoría')).toHaveValue('entrante')
    await expect(page.getByLabel('Disponible').locator('option:checked')).toHaveText('Sí')
    await expect(page.getByLabel('Descripción (opcional)')).toHaveValue('Descripción existente')

    const ingredients = page.getByRole('list', { name: 'Ingredientes añadidos' })
    await expect(ingredients.getByRole('listitem')).toHaveCount(1)
    await expect(ingredients).toContainText('Tomate (kg) — 2')
    await expect(page.getByRole('button', { name: 'Eliminar Tomate (kg)' })).toBeVisible()
  })
})
