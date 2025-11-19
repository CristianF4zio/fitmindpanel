import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges, TemplateRef, ChangeDetectorRef, AfterViewInit, ElementRef, ViewChild } from '@angular/core';

declare var $: any;

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  width?: string;
  align?: 'left' | 'center' | 'right';
}

export interface TableAction {
  icon: string;
  label: string;
  handler: (row: any) => void;
  class?: string;
}

@Component({
  selector: 'app-dynamic-table',
  templateUrl: './dynamic-table.html',
  styleUrls: ['./dynamic-table.scss'],
  standalone: false
})
export class DynamicTable implements OnInit, OnChanges, AfterViewInit {
  @Input() columns: TableColumn[] = [];
  @Input() data: any[] = [];
  @Input() searchable: boolean = true;
  @Input() searchPlaceholder: string = 'Buscar...';
  @Input() selectable: boolean = false;
  @Input() pageSize: number = 10;
  @Input() showPagination: boolean = true;
  @Input() actions: TableAction[] = [];
  @Input() emptyMessage: string = 'No hay datos disponibles';
  @Input() loading: boolean = false;

  @Output() rowClick = new EventEmitter<any>();
  @Output() selectionChange = new EventEmitter<any[]>();

  searchTerm: string = '';
  currentPage: number = 1;
  sortColumn: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';
  selectedRows: Set<any> = new Set();
  selectedIds: Set<string> = new Set();
  selectAll: boolean = false;

  filteredData: any[] = [];
  paginatedData: any[] = [];
  totalPages: number = 1;

  constructor(private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.applyFilters();
  }

  ngAfterViewInit(): void {
    // No necesitamos inicializar checkboxes de Fomantic UI para selección
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data'] || changes['pageSize']) {
      this.applyFilters();
    }
  }

  applyFilters(): void {
    // Aplicar búsqueda
    this.filteredData = this.data.filter(item => {
      if (!this.searchTerm) return true;
      
      const searchLower = this.searchTerm.toLowerCase();
      return this.columns.some(col => {
        const value = this.getValue(item, col.key);
        return value && value.toString().toLowerCase().includes(searchLower);
      });
    });

    // Aplicar ordenamiento
    if (this.sortColumn) {
      this.filteredData.sort((a, b) => {
        const aVal = a[this.sortColumn];
        const bVal = b[this.sortColumn];
        
        if (aVal === null || aVal === undefined) return 1;
        if (bVal === null || bVal === undefined) return -1;
        
        const comparison = aVal.toString().localeCompare(bVal.toString(), undefined, { numeric: true });
        return this.sortDirection === 'asc' ? comparison : -comparison;
      });
    }

    // Calcular paginación
    this.totalPages = Math.ceil(this.filteredData.length / this.pageSize);
    this.currentPage = Math.min(this.currentPage, this.totalPages || 1);
    this.updatePaginatedData();
  }

  updatePaginatedData(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedData = this.filteredData.slice(start, end);
    // Actualizar el estado de "seleccionar todos" cuando cambia la página
    this.updateSelectAllState();
  }

  onSearch(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  onSort(column: TableColumn): void {
    if (!column.sortable) return;

    if (this.sortColumn === column.key) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column.key;
      this.sortDirection = 'asc';
    }
    this.applyFilters();
  }

  getSortIcon(column: TableColumn): string {
    if (this.sortColumn !== column.key) return 'sort';
    return this.sortDirection === 'asc' ? 'sort up' : 'sort down';
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePaginatedData();
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePaginatedData();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePaginatedData();
    }
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxPages = 5;
    let start = Math.max(1, this.currentPage - Math.floor(maxPages / 2));
    let end = Math.min(this.totalPages, start + maxPages - 1);
    
    if (end - start < maxPages - 1) {
      start = Math.max(1, end - maxPages + 1);
    }
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  }

  onRowClick(row: any): void {
    this.rowClick.emit(row);
  }

  getRowId(row: any): string | number {
    if (row && typeof row === 'object') {
      if (row.id !== undefined && row.id !== null) {
        return String(row.id);
      }
      if (row._id !== undefined && row._id !== null) {
        return String(row._id);
      }
    }
    // Fallback: usar una clave única basada en el contenido
    return JSON.stringify(row);
  }

  isRowSelected(row: any): boolean {
    if (!row) return false;
    const rowId = String(this.getRowId(row));
    return this.selectedIds.has(rowId);
  }

  onRowSelect(row: any, event: any): void {
    if (!event || !event.target) {
      return;
    }
    
    event.stopPropagation();
    
    const rowId = String(this.getRowId(row));
    const checkbox = event.target as HTMLInputElement;
    
    // Determinar el nuevo estado: si está seleccionado, deseleccionar, y viceversa
    const currentlySelected = this.isRowSelected(row);
    const newCheckedState = !currentlySelected;
    
    // Actualizar el Set de IDs seleccionados
    if (newCheckedState) {
      this.selectedIds.add(rowId);
    } else {
      this.selectedIds.delete(rowId);
    }
    
    // Sincronizar el estado del checkbox con nuestro estado interno
    checkbox.checked = newCheckedState;
    
    // Actualizar el estado de "seleccionar todos"
    this.updateSelectAllState();
    
    // Emitir los cambios
    this.emitSelection();
    this.cdr.detectChanges();
  }

  updateSelectAllState(): void {
    if (this.selectable && this.paginatedData.length > 0) {
      this.selectAll = this.paginatedData.every(r => this.isRowSelected(r));
    } else {
      this.selectAll = false;
    }
  }

  onSelectAll(event: any): void {
    if (event) {
      event.stopPropagation();
    }
    const checkbox = event ? event.target : null;
    const isChecked = checkbox ? checkbox.checked : !this.selectAll;
    this.selectAll = isChecked;
    
    if (this.selectAll) {
      this.paginatedData.forEach(row => {
        const rowId = String(this.getRowId(row));
        this.selectedIds.add(rowId);
      });
    } else {
      // Obtener IDs de la página actual
      const currentPageIds = new Set(this.paginatedData.map(r => String(this.getRowId(r))));
      
      // Remover IDs de la selección
      currentPageIds.forEach(id => {
        this.selectedIds.delete(id);
      });
    }
    this.emitSelection();
    this.cdr.detectChanges();
  }

  emitSelection(): void {
    // Reconstruir selectedRows con los IDs seleccionados
    const selectedArray: any[] = [];
    this.selectedIds.forEach(id => {
      const idStr = String(id);
      const row = this.data.find(r => {
        const rId = String(this.getRowId(r));
        return rId === idStr;
      });
      if (row) {
        selectedArray.push(row);
      }
    });
    // Actualizar selectedRows
    this.selectedRows.clear();
    selectedArray.forEach(row => this.selectedRows.add(row));
    this.selectionChange.emit(selectedArray);
  }

  getValue(row: any, key: string): any {
    return key.split('.').reduce((obj, k) => obj?.[k], row);
  }

  getCurrentPageEnd(): number {
    return Math.min(this.currentPage * this.pageSize, this.filteredData.length);
  }

  get currentPageStart(): number {
    if (this.filteredData.length === 0) return 0;
    return (this.currentPage - 1) * this.pageSize + 1;
  }
}