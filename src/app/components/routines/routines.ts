import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ModalService } from '../../services/modal.service';

export interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps?: string;
  weight?: string;
  duration?: string;
  notes?: string;
}

export interface Routine {
  id: string;
  name: string;
  description: string;
  duration: string;
  difficulty: string;
  exercises: number;
  exerciseList?: Exercise[];
  image?: string;
}

@Component({
  selector: 'app-routines',
  templateUrl: './routines.html',
  styleUrls: ['./routines.scss'],
  standalone: false
})
export class Routines implements OnInit {
  routines: Routine[] = [
    {
      id: '1',
      name: 'Rutina de Fuerza',
      description: 'Rutina enfocada en desarrollo de fuerza muscular',
      duration: '60 min',
      difficulty: 'Intermedia',
      exercises: 8,
      exerciseList: [
        { id: '1', name: 'Press de Banca', sets: 4, reps: '8-10', weight: '80kg', notes: 'Calentar antes' },
        { id: '2', name: 'Sentadillas', sets: 4, reps: '10-12', weight: '100kg' },
        { id: '3', name: 'Peso Muerto', sets: 3, reps: '6-8', weight: '120kg' },
        { id: '4', name: 'Press Militar', sets: 3, reps: '8-10', weight: '50kg' },
        { id: '5', name: 'Remo con Barra', sets: 4, reps: '10-12', weight: '70kg' },
        { id: '6', name: 'Curl de Bíceps', sets: 3, reps: '12-15', weight: '20kg' },
        { id: '7', name: 'Extensiones de Tríceps', sets: 3, reps: '12-15', weight: '15kg' },
        { id: '8', name: 'Abdominales', sets: 3, reps: '20', notes: 'Sin peso' }
      ]
    },
    {
      id: '2',
      name: 'Rutina Cardio',
      description: 'Entrenamiento cardiovascular intenso',
      duration: '45 min',
      difficulty: 'Avanzada',
      exercises: 6,
      exerciseList: [
        { id: '1', name: 'Trote', sets: 1, duration: '10 min', notes: 'Ritmo moderado' },
        { id: '2', name: 'Burpees', sets: 4, reps: '12', notes: 'Descanso 30 seg' },
        { id: '3', name: 'Saltos de Caja', sets: 3, reps: '15', notes: 'Altura: 60cm' },
        { id: '4', name: 'Mountain Climbers', sets: 3, duration: '45 seg', notes: 'Descanso 15 seg' },
        { id: '5', name: 'Jumping Jacks', sets: 3, reps: '30', notes: 'Rápido' },
        { id: '6', name: 'Enfriamiento', sets: 1, duration: '5 min', notes: 'Caminata suave' }
      ]
    },
    {
      id: '3',
      name: 'Rutina de Flexibilidad',
      description: 'Mejora tu flexibilidad y movilidad',
      duration: '30 min',
      difficulty: 'Principiante',
      exercises: 5,
      exerciseList: [
        { id: '1', name: 'Estiramiento de Cuádriceps', sets: 2, duration: '30 seg', notes: 'Cada pierna' },
        { id: '2', name: 'Estiramiento de Isquiotibiales', sets: 2, duration: '30 seg', notes: 'Mantener posición' },
        { id: '3', name: 'Estiramiento de Hombros', sets: 2, duration: '20 seg', notes: 'Suave' },
        { id: '4', name: 'Rotación de Cadera', sets: 2, reps: '10', notes: 'Cada lado' },
        { id: '5', name: 'Relajación Final', sets: 1, duration: '5 min', notes: 'Respiración profunda' }
      ]
    }
  ];

  currentRoutine: Routine | null = null;
  viewMode: 'list' | 'detail' | 'edit' | 'create' = 'list';
  routineId: string | null = null;
  showExerciseModal = false;
  editingExercise: Exercise | null = null;
  editingExerciseIndex: number | null = null;
  
  newExercise: Exercise = {
    id: '',
    name: '',
    sets: 1,
    reps: '',
    weight: '',
    duration: '',
    notes: ''
  };

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private modalService: ModalService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const currentUrl = this.router.url;
      
      if (currentUrl.includes('/new')) {
        // Vista de creación
        this.currentRoutine = {
          id: '',
          name: '',
          description: '',
          duration: '',
          difficulty: 'Principiante',
          exercises: 0,
          exerciseList: []
        };
        this.viewMode = 'create';
        this.routineId = null;
      } else if (params['id']) {
        // Vista de detalle o edición
        this.routineId = params['id'];
        const isEdit = currentUrl.includes('/edit');
        this.currentRoutine = this.routines.find(r => r.id === this.routineId) || null;
        
        if (this.currentRoutine) {
          // Crear una copia para editar
          this.currentRoutine = { ...this.currentRoutine };
          if (this.currentRoutine.exerciseList) {
            this.currentRoutine.exerciseList = this.currentRoutine.exerciseList.map(ex => ({ ...ex }));
          }
          this.viewMode = isEdit ? 'edit' : 'detail';
        } else {
          this.viewMode = 'list';
          this.currentRoutine = null;
          this.router.navigate(['/routines']);
        }
      } else {
        // Vista de lista
        this.viewMode = 'list';
        this.currentRoutine = null;
        this.routineId = null;
      }
    });
  }

  viewRoutine(id: string): void {
    this.router.navigate(['/routines', id]);
  }

  editRoutine(id: string): void {
    this.router.navigate(['/routines', id, 'edit']);
  }

  saveRoutine(): void {
    if (!this.currentRoutine) return;

    // Validar campos obligatorios
    if (!this.currentRoutine.name || !this.currentRoutine.description) {
      this.modalService.showError('Error', 'Por favor completa los campos obligatorios (Nombre y Descripción).');
      return;
    }

    if (!this.currentRoutine.exerciseList || this.currentRoutine.exerciseList.length === 0) {
      this.modalService.showError('Error', 'Debes agregar al menos un ejercicio a la rutina.');
      return;
    }

    // Actualizar el contador de ejercicios
    this.currentRoutine.exercises = this.currentRoutine.exerciseList.length;

    // Si estamos editando una rutina existente
    if (this.routineId && this.viewMode === 'edit') {
      const index = this.routines.findIndex(r => r.id === this.routineId);
      if (index > -1) {
        // Actualizar la rutina en el array
        this.routines[index] = { ...this.currentRoutine };
        this.modalService.showSuccess('Rutina Guardada', 'La rutina ha sido guardada correctamente.', () => {
          this.backToList();
        });
      } else {
        this.modalService.showError('Error', 'No se pudo encontrar la rutina a editar.');
      }
    } else if (this.viewMode === 'create') {
      // Si estamos creando una nueva rutina, usar saveNewRoutine
      this.saveNewRoutine();
    } else {
      this.modalService.showError('Error', 'Estado de edición no válido.');
    }
  }

  createRoutine(): void {
    this.currentRoutine = {
      id: '',
      name: '',
      description: '',
      duration: '',
      difficulty: 'Principiante',
      exercises: 0,
      exerciseList: []
    };
    this.viewMode = 'create';
  }

      openExerciseModal(index?: number): void {
        if (index !== undefined && this.currentRoutine?.exerciseList) {
          this.editingExerciseIndex = index;
          this.editingExercise = { ...this.currentRoutine.exerciseList[index] };
        } else {
          this.editingExerciseIndex = null;
          this.editingExercise = {
            id: '',
            name: '',
            sets: 1,
            reps: '',
            weight: '',
            duration: '',
            notes: ''
          };
        }
        this.showExerciseModal = true;
        this.toggleBodyScroll(true);
      }

      closeExerciseModal(): void {
        this.showExerciseModal = false;
        this.editingExercise = null;
        this.editingExerciseIndex = null;
        this.newExercise = {
          id: '',
          name: '',
          sets: 1,
          reps: '',
          weight: '',
          duration: '',
          notes: ''
        };
        this.toggleBodyScroll(false);
      }

      ngOnDestroy(): void {
        this.toggleBodyScroll(false);
      }

      private toggleBodyScroll(disable: boolean): void {
        if (disable) {
          document.body.style.overflow = 'hidden';
          const scrollbarWidth = this.getScrollbarWidth();
          if (scrollbarWidth > 0) {
            document.body.style.paddingRight = scrollbarWidth + 'px';
          }
        } else {
          document.body.style.overflow = '';
          document.body.style.paddingRight = '';
        }
      }

      private getScrollbarWidth(): number {
        const outer = document.createElement('div');
        outer.style.visibility = 'hidden';
        outer.style.overflow = 'scroll';
        (outer.style as any).msOverflowStyle = 'scrollbar';
        outer.style.width = '100px';
        document.body.appendChild(outer);
        
        const inner = document.createElement('div');
        inner.style.width = '100%';
        outer.appendChild(inner);
        
        const scrollbarWidth = outer.offsetWidth - inner.offsetWidth;
        outer.parentNode?.removeChild(outer);
        
        return scrollbarWidth;
      }

      @HostListener('window:resize', ['$event'])
      onResize(): void {
        if (this.showExerciseModal) {
          this.toggleBodyScroll(true);
        }
      }

  saveExercise(): void {
    if (!this.editingExercise || !this.currentRoutine) return;

    if (!this.editingExercise.name.trim()) {
      this.modalService.showError('Error', 'El nombre del ejercicio es requerido.');
      return;
    }

    if (!this.currentRoutine.exerciseList) {
      this.currentRoutine.exerciseList = [];
    }

    if (this.editingExerciseIndex !== null && this.editingExerciseIndex >= 0) {
      // Editar ejercicio existente
      this.currentRoutine.exerciseList[this.editingExerciseIndex] = { ...this.editingExercise };
    } else {
      // Agregar nuevo ejercicio
      const exerciseId = (this.currentRoutine.exerciseList.length + 1).toString();
      this.editingExercise.id = exerciseId;
      this.currentRoutine.exerciseList.push({ ...this.editingExercise });
    }

    this.currentRoutine.exercises = this.currentRoutine.exerciseList.length;
    this.closeExerciseModal();
  }

  removeExercise(index: number): void {
    if (this.currentRoutine?.exerciseList) {
      this.currentRoutine.exerciseList.splice(index, 1);
      this.currentRoutine.exercises = this.currentRoutine.exerciseList.length;
    }
  }

  editExercise(exercise: Exercise): void {
    if (!this.currentRoutine || !this.currentRoutine.exerciseList) {
      return;
    }
    const index = this.currentRoutine.exerciseList.findIndex(e => e.id === exercise.id);
    if (index >= 0) {
      this.openExerciseModal(index);
    }
  }

  deleteExercise(exerciseId: string): void {
    if (!this.currentRoutine || !this.currentRoutine.exerciseList) {
      return;
    }
    const index = this.currentRoutine.exerciseList.findIndex(e => e.id === exerciseId);
    if (index >= 0) {
      this.modalService.showConfirm(
        'Eliminar Ejercicio',
        `¿Estás seguro de eliminar el ejercicio "${this.currentRoutine.exerciseList[index].name}"?`,
        () => {
          this.removeExercise(index);
        }
      );
    }
  }

  saveNewRoutine(): void {
    if (!this.currentRoutine) return;

    if (!this.currentRoutine.name || !this.currentRoutine.description) {
      this.modalService.showError('Error', 'Por favor completa los campos obligatorios (Nombre y Descripción).');
      return;
    }

    if (!this.currentRoutine.exerciseList || this.currentRoutine.exerciseList.length === 0) {
      this.modalService.showError('Error', 'Debes agregar al menos un ejercicio a la rutina.');
      return;
    }

    // Generar un ID único
    const newId = (this.routines.length + 1).toString();
    this.currentRoutine.id = newId;
    
    // Agregar la nueva rutina
    this.routines.push({ ...this.currentRoutine });
    
    this.modalService.showSuccess('Rutina Creada', 'La rutina ha sido creada correctamente.', () => {
      this.viewMode = 'list';
      this.currentRoutine = null;
      this.closeExerciseModal();
    });
  }

  backToList(): void {
    this.viewMode = 'list';
    this.currentRoutine = null;
    this.closeExerciseModal();
  }

  deleteRoutine(id: string): void {
    const routine = this.routines.find(r => r.id === id);
    if (!routine) {
      return;
    }

    this.modalService.showConfirm(
      'Eliminar Rutina',
      `¿Estás seguro de eliminar la rutina "${routine.name}"? Esta acción no se puede deshacer.`,
      () => {
        const index = this.routines.findIndex(r => r.id === id);
        if (index > -1) {
          this.routines.splice(index, 1);
          
          // Si la rutina eliminada es la que está siendo visualizada, volver a la lista
          if (this.currentRoutine?.id === id) {
            this.backToList();
          }
          
          this.modalService.showSuccess('Rutina Eliminada', 'La rutina ha sido eliminada correctamente.');
        }
      }
    );
  }
}