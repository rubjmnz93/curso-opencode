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
