import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ModalService } from '../../services/modal.service';
import { TableColumn, TableAction } from '../dynamic-table/dynamic-table';

export interface Diet {
  id: string;
  name: string;
  type: string;
  duration: string;
  calories: number;
  created: string;
  description?: string;
  meals?: string[];
  restrictions?: string[];
}

@Component({
  selector: 'app-diets',
  templateUrl: './diets.html',
  styleUrls: ['./diets.scss'],
  standalone: false
})
export class Diets implements OnInit {
  diets: Diet[] = [
    { 
      id: '1', 
      name: 'Dieta Mediterránea', 
      type: 'Balanceada', 
      duration: '30 días', 
      calories: 2000, 
      created: '2024-01-15',
      description: 'Dieta basada en la alimentación tradicional de los países mediterráneos.',
      meals: ['Desayuno: Yogur con frutas y granola', 'Almuerzo: Ensalada con pescado', 'Merienda: Frutos secos', 'Cena: Pasta integral con verduras'],
      restrictions: ['Sin azúcares refinados', 'Límite de carnes rojas']
    },
    { 
      id: '2', 
      name: 'Dieta Keto', 
      type: 'Baja en Carbohidratos', 
      duration: '14 días', 
      calories: 1500, 
      created: '2024-01-14',
      description: 'Dieta cetogénica alta en grasas y muy baja en carbohidratos.',
      meals: ['Desayuno: Huevos con tocino', 'Almuerzo: Pollo con verduras', 'Merienda: Aguacate', 'Cena: Salmón con brócoli'],
      restrictions: ['Máximo 20g de carbohidratos diarios', 'Sin azúcares', 'Sin granos']
    },
    { 
      id: '3', 
      name: 'Dieta Vegana', 
      type: 'Plant-based', 
      duration: '30 días', 
      calories: 1800, 
      created: '2024-01-13',
      description: 'Dieta completamente basada en plantas.',
      meals: ['Desayuno: Smoothie verde', 'Almuerzo: Ensalada de quinoa', 'Merienda: Hummus con vegetales', 'Cena: Tacos de frijoles'],
      restrictions: ['Sin productos de origen animal', 'Sin lácteos', 'Sin huevos']
    }
  ];

  currentDiet: Diet | null = null;
  viewMode: 'list' | 'detail' | 'edit' | 'create' = 'list';
  dietId: string | null = null;
  newMeal: string = '';
  newRestriction: string = '';

  tableColumns: TableColumn[] = [
    { key: 'name', label: 'Nombre', sortable: true },
    { key: 'type', label: 'Tipo', sortable: true },
    { key: 'duration', label: 'Duración', sortable: true, align: 'center' },
    { key: 'calories', label: 'Calorías Diarias', sortable: true, align: 'center' },
    { key: 'created', label: 'Fecha Creación', sortable: true }
  ];

  tableActions: TableAction[] = [
    { icon: 'eye', label: 'Ver', handler: (row) => this.viewDetail(row.id), class: 'primary' },
    { icon: 'pencil', label: 'Editar', handler: (row) => this.editDiet(row.id) },
    { icon: 'trash', label: 'Eliminar', handler: (row) => this.deleteDiet(row.id), class: 'red' }
  ];

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private modalService: ModalService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.dietId = params['id'];
        const isEdit = this.router.url.includes('/edit');
        this.currentDiet = { ...(this.diets.find(d => d.id === this.dietId) || null as any) };
        
        if (this.currentDiet) {
          this.viewMode = isEdit ? 'edit' : 'detail';
        } else {
          this.viewMode = 'list';
          this.router.navigate(['/diets']);
        }
      } else {
        this.viewMode = 'list';
        this.currentDiet = null;
      }
    });
  }

  formatData(): any[] {
    return this.diets.map(diet => ({
      ...diet,
      calories: `${diet.calories} cal`
    }));
  }

  viewDetail(id: string): void {
    this.router.navigate(['/diets', id]);
  }

  editDiet(id: string): void {
    this.router.navigate(['/diets', id, 'edit']);
  }

  deleteDiet(id: string): void {
    const diet = this.diets.find(d => d.id === id);
    this.modalService.showConfirm(
      'Eliminar Dieta',
      `¿Estás seguro de eliminar la dieta "${diet?.name}"?`,
      () => {
        const index = this.diets.findIndex(d => d.id === id);
        if (index > -1) {
          this.diets.splice(index, 1);
          this.modalService.showSuccess('Dieta Eliminada', 'La dieta ha sido eliminada correctamente.');
        }
      }
    );
  }

  createDiet(): void {
    this.currentDiet = {
      id: '',
      name: '',
      type: '',
      duration: '',
      calories: 0,
      created: new Date().toISOString().split('T')[0],
      description: '',
      meals: [],
      restrictions: []
    };
    this.viewMode = 'create';
  }

  addMeal(): void {
    if (this.newMeal.trim() && this.currentDiet) {
      if (!this.currentDiet.meals) {
        this.currentDiet.meals = [];
      }
      this.currentDiet.meals.push(this.newMeal.trim());
      this.newMeal = '';
    }
  }

  removeMeal(index: number): void {
    if (this.currentDiet?.meals) {
      this.currentDiet.meals.splice(index, 1);
    }
  }

  addRestriction(): void {
    if (this.newRestriction.trim() && this.currentDiet) {
      if (!this.currentDiet.restrictions) {
        this.currentDiet.restrictions = [];
      }
      this.currentDiet.restrictions.push(this.newRestriction.trim());
      this.newRestriction = '';
    }
  }

  removeRestriction(index: number): void {
    if (this.currentDiet?.restrictions) {
      this.currentDiet.restrictions.splice(index, 1);
    }
  }

  saveNewDiet(): void {
    if (!this.currentDiet) return;

    if (!this.currentDiet.name || !this.currentDiet.type) {
      this.modalService.showError('Error', 'Por favor completa los campos obligatorios (Nombre y Tipo).');
      return;
    }

    // Generar un ID único
    const newId = (this.diets.length + 1).toString();
    this.currentDiet.id = newId;
    
    // Agregar la nueva dieta
    this.diets.push({ ...this.currentDiet });
    
    this.modalService.showSuccess('Dieta Creada', 'La dieta ha sido creada correctamente.', () => {
      this.viewMode = 'list';
      this.currentDiet = null;
      this.newMeal = '';
      this.newRestriction = '';
    });
  }

  backToList(): void {
    this.viewMode = 'list';
    this.currentDiet = null;
    this.newMeal = '';
    this.newRestriction = '';
  }

  saveDiet(): void {
    if (this.currentDiet && this.dietId) {
      const index = this.diets.findIndex(d => d.id === this.dietId);
      if (index > -1) {
        this.diets[index] = { ...this.currentDiet };
      }
      this.modalService.showSuccess('Dieta Guardada', 'La dieta ha sido guardada correctamente.', () => {
        this.backToList();
      });
    }
  }
}