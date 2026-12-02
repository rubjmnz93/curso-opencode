import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'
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

async function expectWcag(page: Page): Promise<void> {
  await expect(page.locator('app-dish-form .fade-in')).toHaveCSS('opacity', '1')
  const results = await new AxeBuilder({ page })
    .include('app-dish-form')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()

  expect(results.violations.map(violation => ({
    id: violation.id,
    impact: violation.impact,
    nodes: violation.nodes.map(node => ({ target: node.target, failureSummary: node.failureSummary }))
  }))).toEqual([])
}

async function addTomato(page: Page): Promise<void> {
  await page.getByLabel('Ingrediente a añadir').selectOption('ingredient-1')
  await page.getByRole('button', { name: 'Añadir ingrediente' }).press('Enter')
  await expect(page.getByRole('list', { name: 'Ingredientes añadidos' })).toBeVisible()
}

function contrastRatio(foreground: string, background: string): number {
  const luminance = (color: string): number => {
    const channels = color.match(/[\d.]+/g)?.slice(0, 3).map(Number)
    if (!channels || channels.length !== 3) throw new Error(`Color no válido: ${color}`)
    const [red, green, blue] = channels.map(channel => {
      const value = channel / 255
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue
  }

  const first = luminance(foreground)
  const second = luminance(background)
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05)
}

test.describe('WCAG 2.2 AA en el formulario de platos', () => {
  test('WCAG AA en creación', async ({ page }) => {
    await setupDishFormFixture(page)
    await openDishForm(page, NEW_DISH_URL)

    await expectWcag(page)
  })

  test('WCAG AA en edición', async ({ page }) => {
    await setupDishFormFixture(page)
    await openDishForm(page, EDIT_DISH_URL)
    await expect(page.getByLabel('Nombre del plato')).toHaveValue('Ensalada existente')

    await expectWcag(page)
  })

  test('WCAG AA con errores de validación', async ({ page }) => {
    await setupDishFormFixture(page)
    await openDishForm(page, NEW_DISH_URL)
    await page.getByLabel('Nombre del plato').press('Enter')
    await expect(page.getByRole('alert')).toBeVisible()

    await expectWcag(page)
  })

  test('WCAG AA con ingredientes añadidos y contraste de controles', async ({ page }) => {
    await setupDishFormFixture(page)
    await openDishForm(page, NEW_DISH_URL)
    await addTomato(page)

    await expectWcag(page)

    const nameColors = await page.getByLabel('Nombre del plato').evaluate(element => {
      const style = getComputedStyle(element)
      return {
        border: style.borderTopColor,
        background: style.backgroundColor,
        card: getComputedStyle(element.closest('.form-card')!).backgroundColor,
        placeholder: getComputedStyle(element, '::placeholder').color
      }
    })
    expect(contrastRatio(nameColors.border, nameColors.background)).toBeGreaterThanOrEqual(3)
    expect(contrastRatio(nameColors.border, nameColors.card)).toBeGreaterThanOrEqual(3)
    expect(contrastRatio(nameColors.placeholder, nameColors.background)).toBeGreaterThanOrEqual(4.5)

    const removeColors = await page.getByRole('button', { name: 'Eliminar Tomate (kg)' }).evaluate(element => ({
      icon: getComputedStyle(element).color,
      background: getComputedStyle(element.closest('.ingredient-chip')!).backgroundColor
    }))
    expect(contrastRatio(removeColors.icon, removeColors.background)).toBeGreaterThanOrEqual(3)
  })

  test('foco visible y no oculto en todos los controles', async ({ page }) => {
    await setupDishFormFixture(page)
    await openDishForm(page, NEW_DISH_URL)
    await addTomato(page)

    const controls = page.locator('app-dish-form a[href], app-dish-form button:not([disabled]), app-dish-form input, app-dish-form select, app-dish-form textarea')
    const count = await controls.count()
    const name = page.getByLabel('Nombre del plato')
    await name.focus()
    await name.press('Shift+Tab')

    for (let index = 0; index < count; index += 1) {
      const control = controls.nth(index)
      await expect(control).toBeFocused()
      await expect(control).toBeInViewport()
      const focusStyle = await control.evaluate(element => {
        const style = getComputedStyle(element)
        return { outlineStyle: style.outlineStyle, outlineWidth: Number.parseFloat(style.outlineWidth) }
      })
      expect(focusStyle.outlineStyle).not.toBe('none')
      expect(focusStyle.outlineWidth).toBeGreaterThanOrEqual(2)
      if (index < count - 1) await page.keyboard.press('Tab')
    }
  })

  test('objetivos interactivos de al menos 24 por 24 píxeles', async ({ page }) => {
    await setupDishFormFixture(page)
    await openDishForm(page, NEW_DISH_URL)
    await addTomato(page)

    const controls = page.locator('app-dish-form a[href], app-dish-form button:not([disabled]), app-dish-form input, app-dish-form select, app-dish-form textarea')
    const count = await controls.count()
    expect(count).toBeGreaterThan(0)

    for (let index = 0; index < count; index += 1) {
      const control: Locator = controls.nth(index)
      const box = await control.boundingBox()
      expect(box, `El control ${index} debe tener caja visible`).not.toBeNull()
      expect(box!.width, `Anchura del control ${index}`).toBeGreaterThanOrEqual(24)
      expect(box!.height, `Altura del control ${index}`).toBeGreaterThanOrEqual(24)
    }
  })
})
