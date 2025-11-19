import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ModalService } from '../../services/modal.service';
import { TableColumn, TableAction } from '../dynamic-table/dynamic-table';

export interface Article {
  id: string;
  title: string;
  category: string;
  author: string;
  status: 'published' | 'draft' | 'archived';
  created: string;
  selected?: boolean;
  content?: string;
  description?: string;
}

@Component({
  selector: 'app-articles',
  templateUrl: './articles.html',
  styleUrls: ['./articles.scss'],
  standalone: false
})
export class Articles implements OnInit {
  articles: Article[] = [
    { 
      id: '1', 
      title: '10 Beneficios del Ejercicio', 
      category: 'Salud', 
      author: 'Admin', 
      status: 'published', 
      created: '2024-01-15',
      description: 'Descubre los múltiples beneficios que el ejercicio regular aporta a tu salud.',
      content: 'El ejercicio regular es fundamental para mantener un estilo de vida saludable...'
    },
    { 
      id: '2', 
      title: 'Rutinas para Principiantes', 
      category: 'Fitness', 
      author: 'Admin', 
      status: 'published', 
      created: '2024-01-14',
      description: 'Guía completa para comenzar tu viaje fitness.',
      content: 'Si estás comenzando en el mundo del fitness, es importante empezar con rutinas adecuadas...'
    },
    { 
      id: '3', 
      title: 'Guía de Nutrición', 
      category: 'Nutrición', 
      author: 'Admin', 
      status: 'draft', 
      created: '2024-01-13',
      description: 'Aprende los fundamentos de una alimentación balanceada.',
      content: 'La nutrición es clave para alcanzar tus objetivos de salud...'
    },
    { 
      id: '4', 
      title: 'Artículo Archivado', 
      category: 'Salud', 
      author: 'Admin', 
      status: 'archived', 
      created: '2024-01-10',
      description: 'Artículo antiguo archivado.',
      content: 'Contenido del artículo archivado...'
    }
  ];

  selectedArticles: Article[] = [];
  currentArticle: Article | null = null;
  viewMode: 'list' | 'create' | 'edit' = 'list';
  articleId: string | null = null;
  isNewArticle = false;

  tableColumns: TableColumn[] = [
    { key: 'title', label: 'Título', sortable: true },
    { key: 'category', label: 'Categoría', sortable: true },
    { key: 'author', label: 'Autor', sortable: true },
    { key: 'statusDisplay', label: 'Estado', sortable: true },
    { key: 'created', label: 'Fecha Creación', sortable: true }
  ];

  tableActions: TableAction[] = [
    { icon: 'pencil', label: 'Editar', handler: (row) => this.editArticle(row.id) },
    { icon: 'trash', label: 'Eliminar', handler: (row) => this.deleteArticle(row.id), class: 'red' }
  ];

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private modalService: ModalService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.articleId = params['id'];
        this.currentArticle = { ...(this.articles.find(a => a.id === this.articleId) || null as any) };
        if (this.currentArticle) {
          this.viewMode = 'edit';
          this.isNewArticle = false;
        } else {
          this.viewMode = 'list';
          this.router.navigate(['/articles']);
        }
      } else if (this.router.url.includes('/new')) {
        this.currentArticle = {
          id: '',
          title: '',
          category: '',
          author: 'Admin',
          status: 'draft',
          created: new Date().toISOString().split('T')[0],
          description: '',
          content: ''
        };
        this.viewMode = 'create';
        this.isNewArticle = true;
      } else {
        this.viewMode = 'list';
        this.currentArticle = null;
      }
    });
  }

  formatData(): any[] {
    return this.articles.map(article => ({
      ...article,
      statusDisplay: article.status === 'published' ? 'Publicado' : 
                     article.status === 'draft' ? 'Borrador' : 'Archivado'
    }));
  }

  onSelectionChange(selected: any[]): void {
    // Mapear los artículos seleccionados desde la tabla
    this.selectedArticles = selected.map(item => {
      const article = this.articles.find(a => a.id === item.id);
      return article;
    }).filter(a => a !== undefined) as Article[];
  }

  publishSelected(): void {
    if (this.selectedArticles.length === 0) {
      this.modalService.showError('Sin Selección', 'Por favor selecciona al menos un artículo.');
      return;
    }
    
    const count = this.selectedArticles.length;
    const articleTitles = this.selectedArticles.map(a => a.title).join(', ');
    
    this.modalService.showConfirm(
      'Publicar Artículos',
      `¿Estás seguro de publicar ${count} artículo(s)?\n\n${articleTitles}`,
      () => {
        // Actualizar el estado de cada artículo seleccionado
        this.selectedArticles.forEach(selectedArticle => {
          const article = this.articles.find(a => a.id === selectedArticle.id);
          if (article) {
            article.status = 'published';
          }
        });
        
        // Limpiar la selección
        this.selectedArticles = [];
        
        // Mostrar mensaje de éxito
        this.modalService.showSuccess(
          'Artículos Publicados', 
          `${count} artículo(s) han sido publicados correctamente.`,
          () => {
            // Forzar actualización de la vista
            // La tabla se actualizará automáticamente porque formatData() vuelve a ejecutarse
          }
        );
      }
    );
  }

  unpublishSelected(): void {
    if (this.selectedArticles.length === 0) {
      this.modalService.showError('Sin Selección', 'Por favor selecciona al menos un artículo.');
      return;
    }
    
    const count = this.selectedArticles.length;
    const articleTitles = this.selectedArticles.map(a => a.title).join(', ');
    
    this.modalService.showConfirm(
      'Dar de Baja Artículos',
      `¿Estás seguro de dar de baja ${count} artículo(s)? Los artículos volverán a estado borrador.\n\n${articleTitles}`,
      () => {
        // Actualizar el estado de cada artículo seleccionado
        this.selectedArticles.forEach(selectedArticle => {
          const article = this.articles.find(a => a.id === selectedArticle.id);
          if (article) {
            article.status = 'draft';
          }
        });
        
        // Limpiar la selección
        this.selectedArticles = [];
        
        // Mostrar mensaje de éxito
        this.modalService.showSuccess(
          'Artículos Dados de Baja', 
          `${count} artículo(s) han sido dados de baja correctamente.`,
          () => {
            // Forzar actualización de la vista
            // La tabla se actualizará automáticamente porque formatData() vuelve a ejecutarse
          }
        );
      }
    );
  }

  archiveSelected(): void {
    if (this.selectedArticles.length === 0) {
      this.modalService.showError('Sin Selección', 'Por favor selecciona al menos un artículo.');
      return;
    }
    const count = this.selectedArticles.length;
    this.modalService.showConfirm(
      'Archivar Artículos',
      `¿Estás seguro de archivar ${count} artículo(s)?`,
      () => {
        this.selectedArticles.forEach(a => a.status = 'archived');
        this.selectedArticles = [];
        this.modalService.showSuccess('Artículos Archivados', `${count} artículo(s) han sido archivados correctamente.`);
      }
    );
  }

  createArticle(): void {
    this.router.navigate(['/articles/new']);
  }

  editArticle(id: string): void {
    this.router.navigate(['/articles', id, 'edit']);
  }

  backToList(): void {
    this.router.navigate(['/articles']);
  }

  saveArticle(): void {
    if (this.currentArticle) {
      if (this.isNewArticle) {
        this.currentArticle.id = (this.articles.length + 1).toString();
        this.articles.push({ ...this.currentArticle });
        this.modalService.showSuccess('Artículo Creado', 'El artículo ha sido creado correctamente.', () => {
          this.backToList();
        });
      } else if (this.articleId) {
        const index = this.articles.findIndex(a => a.id === this.articleId);
        if (index > -1) {
          this.articles[index] = { ...this.currentArticle };
        }
        this.modalService.showSuccess('Artículo Guardado', 'El artículo ha sido guardado correctamente.', () => {
          this.backToList();
        });
      }
    }
  }

  get hasSelectedArticles(): boolean {
    return this.selectedArticles.length > 0;
  }

  deleteArticle(id: string): void {
    const article = this.articles.find(a => a.id === id);
    this.modalService.showConfirm(
      'Eliminar Artículo',
      `¿Estás seguro de eliminar el artículo "${article?.title}"?`,
      () => {
        const index = this.articles.findIndex(a => a.id === id);
        if (index > -1) {
          this.articles.splice(index, 1);
          this.modalService.showSuccess('Artículo Eliminado', 'El artículo ha sido eliminado correctamente.');
        }
      }
    );
  }
}