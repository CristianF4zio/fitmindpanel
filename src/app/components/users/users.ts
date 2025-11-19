import { Component, OnDestroy, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { ModalService } from '../../services/modal.service';
import { TableColumn, TableAction } from '../dynamic-table/dynamic-table';

export interface User {
  id: string;
  name: string;
  subtitle: string;
  email: string;
  phone: string;
  role: string;
  roleColor: string;
  status: string;
  statusColor: string;
  avatarColor: string;
}

@Component({
  selector: 'app-users',
  templateUrl: './users.html',
  styleUrls: ['./users.scss'],
  standalone: false
})
export class Users implements OnDestroy {
  selectedUser: User | null = null;
  showUserModal = false;
  showUserDetail = false;
  showEditModal = false;
  selectedTrainer = '';
  editingUser: User | null = null;

  users: User[] = [
    {
      id: '1',
      name: 'Juan Pérez',
      subtitle: 'Usuario Administrador',
      email: 'juan.perez@nexledger.com',
      phone: '+1-555-0101',
      role: 'Administrador',
      roleColor: 'red',
      status: 'Activo',
      statusColor: 'green',
      avatarColor: 'red'
    },
    {
      id: '2',
      name: 'María García',
      subtitle: 'Usuario Gerente',
      email: 'maria.garcia@nexledger.com',
      phone: '+1-555-0102',
      role: 'Gerente',
      roleColor: 'orange',
      status: 'Activo',
      statusColor: 'green',
      avatarColor: 'orange'
    },
    {
      id: '3',
      name: 'Carlos López',
      subtitle: 'Usuario Empleado',
      email: 'carlos.lopez@nexledger.com',
      phone: '+1-555-0103',
      role: 'Empleado',
      roleColor: 'green',
      status: 'Activo',
      statusColor: 'green',
      avatarColor: 'green'
    },
    {
      id: '4',
      name: 'Ana Martín',
      subtitle: 'Usuario Empleado',
      email: 'ana.martin@nexledger.com',
      phone: '+1-555-0104',
      role: 'Empleado',
      roleColor: 'green',
      status: 'Pendiente',
      statusColor: 'grey',
      avatarColor: 'green'
    },
    {
      id: '5',
      name: 'Roberto Sánchez',
      subtitle: 'Usuario Empleado',
      email: 'roberto.sanchez@nexledger.com',
      phone: '+1-555-0105',
      role: 'Empleado',
      roleColor: 'green',
      status: 'Suspendido',
      statusColor: 'orange',
      avatarColor: 'green'
    }
  ];

  tableColumns: TableColumn[] = [
    { key: 'name', label: 'Nombre', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'phone', label: 'Teléfono', sortable: true },
    { key: 'role', label: 'Rol', sortable: true },
    { key: 'status', label: 'Estado', sortable: true }
  ];

  tableActions: TableAction[] = [
    { icon: 'pencil', label: 'Editar', handler: (row) => {
      const user = this.users.find(u => u.id === row.id);
      if (user) this.editUser(user);
    }},
    { icon: 'info circle', label: 'Info', handler: (row) => {
      const user = this.users.find(u => u.id === row.id);
      if (user) this.openUserModal(user);
    }},
    { icon: 'trash', label: 'Eliminar', handler: (row) => {
      const user = this.users.find(u => u.id === row.id);
      if (user) this.deleteUser(user);
    }, class: 'red' }
  ];

  constructor(
    private router: Router,
    private modalService: ModalService
  ) {}

  openUserModal(user: User): void {
    this.selectedUser = user;
    this.showUserModal = true;
    this.toggleBodyScroll(true);
  }

  closeUserModal(): void {
    this.showUserModal = false;
    this.selectedUser = null;
    this.toggleBodyScroll(false);
  }

  viewUserDetail(user: User): void {
    this.selectedUser = user;
    this.showUserDetail = true;
  }

  closeUserDetail(): void {
    this.showUserDetail = false;
    this.selectedUser = null;
  }

  editUser(user: User): void {
    this.editingUser = { ...user };
    this.showEditModal = true;
    this.toggleBodyScroll(true);
  }

  closeEditModal(): void {
    this.showEditModal = false;
    this.editingUser = null;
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
    if (this.showUserModal || this.showEditModal) {
      this.toggleBodyScroll(true);
    }
  }

  saveUserChanges(): void {
    if (this.editingUser) {
      const index = this.users.findIndex(u => u.id === this.editingUser!.id);
      if (index > -1) {
        this.users[index] = { ...this.editingUser };
        this.modalService.showSuccess(
          'Usuario Actualizado',
          `Los cambios en ${this.editingUser.name} se han guardado correctamente.`,
          () => {
            this.closeEditModal();
          }
        );
      }
    }
  }

  deleteUser(user: User): void {
    this.modalService.showConfirm(
      'Eliminar Usuario',
      `¿Estás seguro de eliminar a ${user.name}?`,
      () => {
        const index = this.users.findIndex(u => u.id === user.id);
        if (index > -1) {
          this.users.splice(index, 1);
          this.modalService.showSuccess('Usuario Eliminado', 'El usuario ha sido eliminado correctamente.');
        }
      }
    );
  }

  assignTrainer(user: User): void {
    if (this.selectedTrainer) {
      this.modalService.showSuccess(
        'Entrenador Asignado',
        `Entrenador ${this.selectedTrainer} asignado correctamente a ${user.name}`,
        () => {
          this.selectedTrainer = '';
          this.closeUserModal();
        }
      );
    } else {
      this.modalService.showError('Error', 'Por favor selecciona un entrenador');
    }
  }

  exportUsers(): void {
    this.modalService.showInfo('Exportar Usuarios', 'La exportación de usuarios se iniciará en breve...');
  }

  onRowClick(row: any): void {
    const user = this.users.find(u => u.id === row.id);
    if (user) {
      this.openUserModal(user);
    }
  }

  formatUserData(users: User[]): any[] {
    return users.map(user => ({
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      status: user.status,
      // Mantener datos adicionales para referencias
      _userData: user
    }));
  }

  updateRoleColor(user: User): void {
    const roleColorMap: { [key: string]: string } = {
      'Administrador': 'red',
      'Gerente': 'orange',
      'Empleado': 'green',
      'Entrenador': 'blue',
      'Supervisor': 'purple'
    };
    user.roleColor = roleColorMap[user.role] || 'grey';
    user.avatarColor = roleColorMap[user.role] || 'grey';
  }

  updateStatusColor(user: User): void {
    const statusColorMap: { [key: string]: string } = {
      'Activo': 'green',
      'Pendiente': 'grey',
      'Suspendido': 'orange',
      'Inactivo': 'red'
    };
    user.statusColor = statusColorMap[user.status] || 'grey';
  }
}