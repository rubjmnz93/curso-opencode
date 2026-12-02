import { expect, test } from '@playwright/test'
import {
  NEW_DISH_URL,
  openDishForm,
  setupDishFormFixture
} from './fixtures/dish-form.fixture'

test.describe('validación por teclado del formulario de platos', () => {
  test('validación de guardado vacío muestra errores, enfoca el nombre y no envía POST', async ({ page }) => {
    await setupDishFormFixture(page)
    let postCount = 0
    page.on('request', request => {
      if (request.method() === 'POST') postCount += 1
    })
    await openDishForm(page, NEW_DISH_URL)

    const name = page.getByLabel('Nombre del plato')
    const price = page.getByLabel('Precio (€)')
    await name.press('Enter')

    await expect(page.getByRole('alert')).toHaveText('Hay errores en el formulario. Revisa los campos marcados.')
    await expect(page.getByText('El nombre del plato es obligatorio.')).toBeVisible()
    await expect(page.getByText('El precio debe ser mayor que cero.')).toBeVisible()
    await expect(name).toHaveAttribute('aria-invalid', 'true')
    await expect(name).toHaveAttribute('aria-describedby', 'name-error')
    await expect(price).toHaveAttribute('aria-invalid', 'true')
    await expect(price).toHaveAttribute('aria-describedby', 'price-error')
    await expect(name).toBeFocused()
    expect(postCount).toBe(0)

    await name.pressSequentially('Plato corregido')
    await expect(page.getByText('El nombre del plato es obligatorio.')).toHaveCount(0)
    await price.press('ControlOrMeta+A')
    await price.pressSequentially('12.5')
    await expect(page.getByText('El precio debe ser mayor que cero.')).toHaveCount(0)
    expect(postCount).toBe(0)
  })

  for (const invalidPrice of ['0', '-1']) {
    test(`validación rechaza un precio de ${invalidPrice} y enfoca el precio`, async ({ page }) => {
      await setupDishFormFixture(page)
      let postCount = 0
      page.on('request', request => {
        if (request.method() === 'POST') postCount += 1
      })
      await openDishForm(page, NEW_DISH_URL)

      const name = page.getByLabel('Nombre del plato')
      const price = page.getByLabel('Precio (€)')
      await name.pressSequentially('Plato de prueba')
      await price.press('ControlOrMeta+A')
      await price.pressSequentially(invalidPrice)
      await price.press('Enter')

      await expect(page.getByText('El nombre del plato es obligatorio.')).toHaveCount(0)
      await expect(page.getByText('El precio debe ser mayor que cero.')).toBeVisible()
      await expect(price).toHaveAttribute('aria-invalid', 'true')
      await expect(price).toBeFocused()
      expect(postCount).toBe(0)
    })
  }
})

test.describe('ingredientes accesibles por teclado', () => {
  test('ingredientes se añaden y eliminan con un orden de foco lógico', async ({ page }) => {
    await setupDishFormFixture(page)
    await openDishForm(page, NEW_DISH_URL)

    const name = page.getByLabel('Nombre del plato')
    const price = page.getByLabel('Precio (€)')
    const category = page.getByLabel('Categoría')
    const available = page.getByLabel('Disponible')
    const description = page.getByLabel('Descripción (opcional)')
    const selector = page.getByLabel('Ingrediente a añadir')
    const quantity = page.getByLabel('Cantidad del ingrediente')
    const addButton = page.getByRole('button', { name: 'Añadir ingrediente' })

    await name.focus()
    await page.keyboard.press('Tab')
    await expect(price).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(category).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(available).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(description).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(selector).toBeFocused()

    await selector.press('ArrowDown')
    await expect(selector).toHaveValue('ingredient-1')
    await selector.press('Tab')
    await expect(quantity).toBeFocused()
    await quantity.press('ControlOrMeta+A')
    await quantity.pressSequentially('2')
    await quantity.press('Tab')
    await expect(addButton).toBeFocused()
    await addButton.press('Enter')

    const list = page.getByRole('list', { name: 'Ingredientes añadidos' })
    await expect(list.getByRole('listitem')).toHaveCount(1)
    await expect(list).toContainText('Tomate (kg) — 2')
    await expect(page.getByRole('status')).toHaveText('Tomate (kg) añadido al plato.')
    await expect(selector).toHaveValue('')
    await expect(quantity).toHaveValue('1')
    await expect(addButton).toBeFocused()

    await addButton.press('Shift+Tab')
    await expect(quantity).toBeFocused()
    await quantity.press('Shift+Tab')
    await expect(selector).toBeFocused()
    await selector.press('Shift+Tab')
    const removeButton = page.getByRole('button', { name: 'Eliminar Tomate (kg)' })
    await expect(removeButton).toBeFocused()
    await removeButton.press('Enter')

    await expect(page.getByRole('list', { name: 'Ingredientes añadidos' })).toHaveCount(0)
    await expect(page.getByRole('status')).toHaveText('Tomate (kg) eliminado del plato.')
    await expect(selector).toBeFocused()
  })

  test('ingredientes anuncia selección ausente, cantidad inválida y duplicados', async ({ page }) => {
    await setupDishFormFixture(page)
    await openDishForm(page, NEW_DISH_URL)

    const selector = page.getByLabel('Ingrediente a añadir')
    const quantity = page.getByLabel('Cantidad del ingrediente')
    const addButton = page.getByRole('button', { name: 'Añadir ingrediente' })
    const status = page.getByRole('status')

    await addButton.focus()
    await addButton.press('Enter')
    await expect(status).toHaveText('Selecciona un ingrediente.')

    await selector.focus()
    await selector.press('ArrowDown')
    await quantity.focus()
    await quantity.press('ControlOrMeta+A')
    await quantity.pressSequentially('0')
    await addButton.focus()
    await addButton.press('Enter')
    await expect(status).toHaveText('La cantidad del ingrediente debe ser mayor que cero.')

    await quantity.press('ControlOrMeta+A')
    await quantity.pressSequentially('1')
    await addButton.focus()
    await addButton.press('Enter')
    await expect(status).toHaveText('Tomate (kg) añadido al plato.')

    await selector.focus()
    await selector.press('ArrowDown')
    await addButton.focus()
    await addButton.press('Enter')
    await expect(status).toHaveText('Tomate (kg) ya está añadido al plato.')
    await expect(page.getByRole('list', { name: 'Ingredientes añadidos' }).getByRole('listitem')).toHaveCount(1)
  })
})
