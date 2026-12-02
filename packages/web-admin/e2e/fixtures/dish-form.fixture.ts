import type { Page, Route } from '@playwright/test'
import type { CreateDishDto, Dish } from '../../src/app/features/dishes/models/dish.model'
import type { Ingredient } from '../../src/app/features/ingredients/models/ingredient.model'
import type { Restaurant } from '../../src/app/features/restaurants/models/restaurant.model'

export const RESTAURANT_ID = 'restaurant-1'
export const DISH_ID = 'dish-1'
export const NEW_DISH_URL = `/restaurants/${RESTAURANT_ID}/dishes/new`
export const EDIT_DISH_URL = `/restaurants/${RESTAURANT_ID}/dishes/${DISH_ID}/edit`
export const DISH_LIST_URL = `/restaurants/${RESTAURANT_ID}/dishes`

const timestamp = '2026-12-02T10:00:00.000Z'

export const ingredients: Ingredient[] = [
  {
    id: 'ingredient-1',
    name: 'Tomate',
    unit: 'kg',
    currentStock: 10,
    restaurantId: RESTAURANT_ID,
    createdAt: timestamp,
    updatedAt: timestamp
  },
  {
    id: 'ingredient-2',
    name: 'Queso',
    unit: 'kg',
    currentStock: 5,
    restaurantId: RESTAURANT_ID,
    createdAt: timestamp,
    updatedAt: timestamp
  },
  {
    id: 'ingredient-3',
    name: 'Lechuga',
    unit: 'unidad',
    currentStock: 8,
    restaurantId: RESTAURANT_ID,
    createdAt: timestamp,
    updatedAt: timestamp
  }
]

const restaurant: Restaurant = {
  id: RESTAURANT_ID,
  name: 'Restaurante de pruebas',
  address: 'Calle Mayor, 1',
  email: 'restaurante@example.com',
  phone: '910000000',
  ownerFirstName: 'Ada',
  ownerLastName: 'Lovelace',
  logoUrl: null,
  createdAt: timestamp,
  updatedAt: timestamp
}

const existingDish: Dish = {
  id: DISH_ID,
  name: 'Ensalada existente',
  description: 'Descripción existente',
  price: 9.5,
  category: 'entrante',
  available: true,
  restaurantId: RESTAURANT_ID,
  ingredients: [{ ingredientId: 'ingredient-1', quantity: 2 }],
  createdAt: timestamp,
  updatedAt: timestamp
}

async function fulfillJson(route: Route, body: unknown, status = 200): Promise<void> {
  await route.fulfill({
    status,
    contentType: 'application/json',
    body: JSON.stringify(body)
  })
}

export async function openDishForm(page: Page, url: string): Promise<void> {
  await page.goto('/login')
  await page.evaluate(targetUrl => {
    window.history.pushState({}, '', targetUrl)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }, url)
}

interface DishFormFixtureOptions {
  saveDelayMs?: number
  saveError?: { status: number, message: string }
}

export async function setupDishFormFixture(page: Page, options: DishFormFixtureOptions = {}): Promise<{ dishes: Dish[] }> {
  const dishes: Dish[] = [structuredClone(existingDish)]

  await page.addInitScript(() => {
    localStorage.setItem('auth_token', 'token-e2e')
    localStorage.setItem('auth_user', JSON.stringify({
      id: 'user-1',
      firstName: 'Ada',
      lastName: 'Lovelace',
      role: 'admin',
      restaurantId: null
    }))
  })

  await page.route(/\/api\/v1\/restaurants(?:\/|$)/, async route => {
    const request = route.request()
    const method = request.method()
    const segments = new URL(request.url()).pathname.split('/').filter(Boolean)
    const resource = segments[4]
    const resourceId = segments[5]

    if (segments.length === 3 && method === 'GET') {
      await fulfillJson(route, [restaurant])
      return
    }

    if (segments[3] !== RESTAURANT_ID) {
      await fulfillJson(route, { message: 'Restaurante no encontrado.' }, 404)
      return
    }

    if (resource === 'ingredients' && method === 'GET') {
      await fulfillJson(route, ingredients)
      return
    }

    if (resource === 'dishes' && (method === 'POST' || method === 'PUT')) {
      if (options.saveDelayMs) {
        await new Promise(resolve => setTimeout(resolve, options.saveDelayMs))
      }
      if (options.saveError) {
        await fulfillJson(route, { message: options.saveError.message }, options.saveError.status)
        return
      }
    }

    if (resource === 'dishes' && !resourceId) {
      if (method === 'GET') {
        await fulfillJson(route, dishes)
        return
      }

      if (method === 'POST') {
        const dto = request.postDataJSON() as CreateDishDto
        const dish: Dish = {
          ...dto,
          id: `dish-${dishes.length + 1}`,
          restaurantId: RESTAURANT_ID,
          createdAt: timestamp,
          updatedAt: timestamp
        }
        dishes.push(dish)
        await fulfillJson(route, dish, 201)
        return
      }
    }

    if (resource === 'dishes' && resourceId) {
      const index = dishes.findIndex(dish => dish.id === resourceId)
      if (index === -1) {
        await fulfillJson(route, { message: 'Plato no encontrado.' }, 404)
        return
      }

      if (method === 'GET') {
        await fulfillJson(route, dishes[index])
        return
      }

      if (method === 'PUT') {
        const dto = request.postDataJSON() as CreateDishDto
        dishes[index] = { ...dishes[index], ...dto, updatedAt: timestamp }
        await fulfillJson(route, dishes[index])
        return
      }
    }

    await fulfillJson(route, { message: 'Ruta simulada no disponible.' }, 404)
  })

  return { dishes }
}
