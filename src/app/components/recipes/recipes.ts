import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ModalService } from '../../services/modal.service';
import { TableColumn, TableAction } from '../dynamic-table/dynamic-table';

export interface Recipe {
  id: string;
  name: string;
  category: string;
  calories: number;
  servings: number;
  time: string;
  created: string;
  ingredients?: string[];
  instructions?: string[];
  description?: string;
}

@Component({
  selector: 'app-recipes',
  templateUrl: './recipes.html',
  styleUrls: ['./recipes.scss'],
  standalone: false
})
export class Recipes implements OnInit {
  recipes: Recipe[] = [
    { 
      id: '1', 
      name: 'Ensalada César', 
      category: 'Ensaladas', 
      calories: 320, 
      servings: 4, 
      time: '15 min', 
      created: '2024-01-15',
      description: 'Ensalada clásica con pollo, lechuga romana y aderezo césar.',
      ingredients: ['Lechuga romana', 'Pollo a la parrilla', 'Crutones', 'Parmesano', 'Aderezo César', 'Aceite de oliva'],
      instructions: ['Cortar la lechuga en trozos', 'Agregar pollo cocido en tiras', 'Añadir crutones y parmesano', 'Mezclar con aderezo césar', 'Servir inmediatamente']
    },
    { 
      id: '2', 
      name: 'Pollo al Horno', 
      category: 'Carnes', 
      calories: 450, 
      servings: 2, 
      time: '45 min', 
      created: '2024-01-14',
      description: 'Pollo asado al horno con especias y verduras.',
      ingredients: ['Pechugas de pollo', 'Papas', 'Brócoli', 'Aceite de oliva', 'Especias', 'Sal y pimienta'],
      instructions: ['Precalentar el horno a 200°C', 'Cortar las papas en cubos', 'Sazonar el pollo con especias', 'Colocar todo en una bandeja', 'Hornear por 40 minutos']
    },
    { 
      id: '3', 
      name: 'Smoothie Verde', 
      category: 'Bebidas', 
      calories: 180, 
      servings: 1, 
      time: '5 min', 
      created: '2024-01-13',
      description: 'Bebida saludable con espinacas y frutas.',
      ingredients: ['Espinacas frescas', 'Plátano', 'Mango', 'Yogur griego', 'Miel', 'Agua'],
      instructions: ['Lavar las espinacas', 'Pelar y cortar las frutas', 'Agregar todos los ingredientes a la licuadora', 'Licuar hasta obtener consistencia suave', 'Servir frío']
    }
  ];

  currentRecipe: Recipe | null = null;
  viewMode: 'list' | 'detail' | 'edit' | 'create' = 'list';
  recipeId: string | null = null;
  newIngredient: string = '';
  newInstruction: string = '';

  tableColumns: TableColumn[] = [
    { key: 'name', label: 'Nombre', sortable: true },
    { key: 'category', label: 'Categoría', sortable: true },
    { key: 'calories', label: 'Calorías', sortable: true, align: 'center' },
    { key: 'servings', label: 'Porciones', sortable: true, align: 'center' },
    { key: 'time', label: 'Tiempo', sortable: true, align: 'center' },
    { key: 'created', label: 'Fecha Creación', sortable: true }
  ];

  tableActions: TableAction[] = [
    { icon: 'eye', label: 'Ver', handler: (row) => this.viewDetail(row.id), class: 'primary' },
    { icon: 'pencil', label: 'Editar', handler: (row) => this.editRecipe(row.id) },
    { icon: 'trash', label: 'Eliminar', handler: (row) => this.deleteRecipe(row.id), class: 'red' }
  ];

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private modalService: ModalService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.recipeId = params['id'];
        const isEdit = this.router.url.includes('/edit');
        this.currentRecipe = { ...(this.recipes.find(r => r.id === this.recipeId) || null as any) };
        
        if (this.currentRecipe) {
          this.viewMode = isEdit ? 'edit' : 'detail';
        } else {
          this.viewMode = 'list';
          this.router.navigate(['/recipes']);
        }
      } else {
        this.viewMode = 'list';
        this.currentRecipe = null;
      }
    });
  }

  formatData(): any[] {
    return this.recipes.map(recipe => ({
      ...recipe,
      calories: `${recipe.calories} cal`,
      servings: recipe.servings.toString()
    }));
  }

  viewDetail(id: string): void {
    this.router.navigate(['/recipes', id]);
  }

  editRecipe(id: string): void {
    this.router.navigate(['/recipes', id, 'edit']);
  }

  deleteRecipe(id: string): void {
    const recipe = this.recipes.find(r => r.id === id);
    this.modalService.showConfirm(
      'Eliminar Receta',
      `¿Estás seguro de eliminar la receta "${recipe?.name}"?`,
      () => {
        const index = this.recipes.findIndex(r => r.id === id);
        if (index > -1) {
          this.recipes.splice(index, 1);
          this.modalService.showSuccess('Receta Eliminada', 'La receta ha sido eliminada correctamente.');
        }
      }
    );
  }

  createRecipe(): void {
    this.currentRecipe = {
      id: '',
      name: '',
      category: '',
      calories: 0,
      servings: 1,
      time: '',
      created: new Date().toISOString().split('T')[0],
      description: '',
      ingredients: [],
      instructions: []
    };
    this.viewMode = 'create';
  }

  addIngredient(): void {
    if (this.newIngredient.trim() && this.currentRecipe) {
      if (!this.currentRecipe.ingredients) {
        this.currentRecipe.ingredients = [];
      }
      this.currentRecipe.ingredients.push(this.newIngredient.trim());
      this.newIngredient = '';
    }
  }

  removeIngredient(index: number): void {
    if (this.currentRecipe?.ingredients) {
      this.currentRecipe.ingredients.splice(index, 1);
    }
  }

  addInstruction(): void {
    if (this.newInstruction.trim() && this.currentRecipe) {
      if (!this.currentRecipe.instructions) {
        this.currentRecipe.instructions = [];
      }
      this.currentRecipe.instructions.push(this.newInstruction.trim());
      this.newInstruction = '';
    }
  }

  removeInstruction(index: number): void {
    if (this.currentRecipe?.instructions) {
      this.currentRecipe.instructions.splice(index, 1);
    }
  }

  saveNewRecipe(): void {
    if (!this.currentRecipe) return;

    if (!this.currentRecipe.name || !this.currentRecipe.category) {
      this.modalService.showError('Error', 'Por favor completa los campos obligatorios (Nombre y Categoría).');
      return;
    }

    // Generar un ID único
    const newId = (this.recipes.length + 1).toString();
    this.currentRecipe.id = newId;
    
    // Agregar la nueva receta
    this.recipes.push({ ...this.currentRecipe });
    
    this.modalService.showSuccess('Receta Creada', 'La receta ha sido creada correctamente.', () => {
      this.viewMode = 'list';
      this.currentRecipe = null;
      this.newIngredient = '';
      this.newInstruction = '';
    });
  }

  backToList(): void {
    this.viewMode = 'list';
    this.currentRecipe = null;
    this.newIngredient = '';
    this.newInstruction = '';
  }

  saveRecipe(): void {
    if (this.currentRecipe && this.recipeId) {
      const index = this.recipes.findIndex(r => r.id === this.recipeId);
      if (index > -1) {
        this.recipes[index] = { ...this.currentRecipe };
      }
      this.modalService.showSuccess('Receta Guardada', 'La receta ha sido guardada correctamente.', () => {
        this.backToList();
      });
    }
  }
}