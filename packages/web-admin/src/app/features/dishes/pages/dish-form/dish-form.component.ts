import { Component, ElementRef, inject, OnInit, signal, ViewChild } from '@angular/core'
import { FormsModule, type NgForm } from '@angular/forms'
import { ActivatedRoute, Router, RouterLink } from '@angular/router'
import { LucideAngularModule } from 'lucide-angular'
import { firstValueFrom } from 'rxjs'
import { DishStore } from '../../store/dish.store'
import { DishService } from '../../services/dish.service'
import { IngredientStore } from '../../../ingredients/store/ingredient.store'
import type { CreateDishDto, DishCategory } from '../../models/dish.model'

@Component({
  selector: 'app-dish-form',
  standalone: true,
  imports: [FormsModule, RouterLink, LucideAngularModule],
  templateUrl: './dish-form.component.html',
  styleUrl: './dish-form.component.css'
})
export class DishFormComponent implements OnInit {
  private readonly store = inject(DishStore)
  private readonly service = inject(DishService)
  readonly ingredientStore = inject(IngredientStore)
  private readonly route = inject(ActivatedRoute)
  private readonly router = inject(Router)

  @ViewChild('dishForm', { read: ElementRef })
  private readonly formElement?: ElementRef<HTMLFormElement>
  @ViewChild('ingredientSelector', { read: ElementRef })
  private readonly ingredientSelector?: ElementRef<HTMLSelectElement>

  isEditing = false
  dishId: string | null = null
  restaurantId: string = ''
  loading = signal(false)
  error = signal<string | null>(null)
  ingredientMessage = signal<string | null>(null)

  categories: DishCategory[] = ['entrante', 'principal', 'postre', 'bebida']

  form: CreateDishDto = {
    name: '',
    description: null,
    price: 0,
    category: 'principal',
    available: true,
    ingredients: []
  }

  newIngredientId = ''
  newIngredientQty = 1

  get pageTitle(): string {
    return this.isEditing ? 'Editar plato' : 'Nuevo plato'
  }

  get listUrl(): string {
    return `/restaurants/${this.restaurantId}/dishes`
  }

  getCategoryLabel(category: string): string {
    const labels: Record<string, string> = {
      'entrante': 'Entrante',
      'principal': 'Principal',
      'postre': 'Postre',
      'bebida': 'Bebida'
    }
    return labels[category] ?? category
  }

  ngOnInit(): void {
    this.restaurantId = this.route.parent?.snapshot.params['restaurantId'] ?? ''
    const id = this.route.snapshot.paramMap.get('id')

    if (this.restaurantId) {
      this.ingredientStore.loadByRestaurant(this.restaurantId)
    }

    if (id && this.restaurantId) {
      this.isEditing = true
      this.dishId = id
      this.loadDish()
    }
  }

  private async loadDish(): Promise<void> {
    this.loading.set(true)
    try {
      const dish = await firstValueFrom(this.service.getById(this.restaurantId, this.dishId!))
      this.form = {
        name: dish.name,
        description: dish.description,
        price: dish.price,
        category: dish.category,
        available: dish.available,
        ingredients: [...dish.ingredients]
      }
    } catch {
      this.error.set('No se pudo cargar el plato.')
    } finally {
      this.loading.set(false)
    }
  }

  addIngredient(): void {
    if (!this.newIngredientId) {
      this.ingredientMessage.set('Selecciona un ingrediente.')
      this.focusIngredientSelector()
      return
    }

    const ingredientName = this.getIngredientName(this.newIngredientId)
    if (!Number.isFinite(this.newIngredientQty) || this.newIngredientQty <= 0) {
      this.ingredientMessage.set('La cantidad del ingrediente debe ser mayor que cero.')
      return
    }

    const exists = this.form.ingredients.some(i => i.ingredientId === this.newIngredientId)
    if (exists) {
      this.ingredientMessage.set(`${ingredientName} ya está añadido al plato.`)
      return
    }

    this.form.ingredients = [
      ...this.form.ingredients,
      { ingredientId: this.newIngredientId, quantity: this.newIngredientQty }
    ]
    this.ingredientMessage.set(`${ingredientName} añadido al plato.`)
    this.newIngredientId = ''
    this.newIngredientQty = 1
  }

  removeIngredient(ingredientId: string): void {
    const ingredient = this.form.ingredients.find(i => i.ingredientId === ingredientId)
    if (!ingredient) return

    const ingredientName = this.getIngredientName(ingredientId)
    this.form.ingredients = this.form.ingredients.filter(i => i.ingredientId !== ingredientId)
    this.ingredientMessage.set(`${ingredientName} eliminado del plato.`)
    this.focusIngredientSelector()
  }

  private focusIngredientSelector(): void {
    setTimeout(() => this.ingredientSelector?.nativeElement.focus())
  }

  getIngredientName(ingredientId: string): string {
    const ingredient = this.ingredientStore.ingredients().find(i => i.id === ingredientId)
    return ingredient ? `${ingredient.name} (${ingredient.unit})` : ingredientId
  }

  async onSubmit(dishForm: NgForm): Promise<void> {
    if (this.loading()) return

    this.error.set(null)

    if (dishForm.invalid) {
      dishForm.form.markAllAsTouched()
      this.error.set('Hay errores en el formulario. Revisa los campos marcados.')
      setTimeout(() => {
        this.formElement?.nativeElement
          .querySelector<HTMLElement>('[name].ng-invalid')
          ?.focus()
      })
      return
    }

    this.loading.set(true)
    try {
      if (this.isEditing && this.dishId) {
        await this.store.update(this.restaurantId, this.dishId, this.form)
      } else {
        await this.store.create(this.restaurantId, this.form)
      }
      this.router.navigate(['/restaurants', this.restaurantId, 'dishes'])
    } catch (err: any) {
      this.error.set(err?.error?.message ?? 'Error al guardar el plato.')
    } finally {
      this.loading.set(false)
    }
  }
}
