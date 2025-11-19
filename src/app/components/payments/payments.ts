import { Component, OnDestroy, HostListener } from '@angular/core';
import { ModalService } from '../../services/modal.service';
import { TableColumn, TableAction } from '../dynamic-table/dynamic-table';

export interface Payment {
  id: string;
  user: string;
  amount: number;
  method: string;
  status: 'completed' | 'pending' | 'failed';
  date: string;
  transactionId: string;
}

@Component({
  selector: 'app-payments',
  templateUrl: './payments.html',
  styleUrls: ['./payments.scss'],
  standalone: false
})
export class Payments implements OnDestroy {
  selectedPayment: Payment | null = null;
  showPaymentModal = false;

  constructor(private modalService: ModalService) {}

  payments: Payment[] = [
    { id: '1', user: 'Juan Pérez', amount: 99.99, method: 'Tarjeta', status: 'completed', date: '2024-01-15', transactionId: 'TXN-001' },
    { id: '2', user: 'María García', amount: 149.99, method: 'PayPal', status: 'pending', date: '2024-01-14', transactionId: 'TXN-002' },
    { id: '3', user: 'Carlos López', amount: 79.99, method: 'Tarjeta', status: 'failed', date: '2024-01-13', transactionId: 'TXN-003' },
    { id: '4', user: 'Ana Martín', amount: 199.99, method: 'Transferencia', status: 'completed', date: '2024-01-12', transactionId: 'TXN-004' },
    { id: '5', user: 'Roberto Sánchez', amount: 59.99, method: 'PayPal', status: 'completed', date: '2024-01-11', transactionId: 'TXN-005' }
  ];

  tableColumns: TableColumn[] = [
    { key: 'user', label: 'Usuario', sortable: true },
    { key: 'amountDisplay', label: 'Monto', sortable: true, align: 'left' },
    { key: 'method', label: 'Método', sortable: true },
    { key: 'statusDisplay', label: 'Estado', sortable: true },
    { key: 'date', label: 'Fecha', sortable: true },
    { key: 'transactionId', label: 'ID Transacción', sortable: true }
  ];

  tableActions: TableAction[] = [
    { icon: 'eye', label: 'Ver Detalles', handler: (row) => this.viewPayment(row), class: 'primary' },
    { icon: 'trash', label: 'Eliminar', handler: (row) => this.deletePayment(row.id), class: 'red' }
  ];

  formatData(): any[] {
    return this.payments.map(payment => ({
      ...payment,
      amountDisplay: `$${payment.amount}`,
      statusDisplay: this.getStatusLabel(payment.status)
    }));
  }

  viewPayment(payment: Payment): void {
    this.selectedPayment = this.payments.find(p => p.id === payment.id) || null;
    this.showPaymentModal = true;
    this.toggleBodyScroll(true);
  }

  closeModal(): void {
    this.showPaymentModal = false;
    this.selectedPayment = null;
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
    if (this.showPaymentModal) {
      this.toggleBodyScroll(true);
    }
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'completed': return 'green';
      case 'pending': return 'orange';
      case 'failed': return 'red';
      default: return 'grey';
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'completed': return 'Completado';
      case 'pending': return 'Pendiente';
      case 'failed': return 'Fallido';
      default: return status;
    }
  }

  deletePayment(id: string): void {
    const payment = this.payments.find(p => p.id === id);
    this.modalService.showConfirm(
      'Eliminar Pago',
      `¿Estás seguro de eliminar el pago de $${payment?.amount} de "${payment?.user}"?`,
      () => {
        const index = this.payments.findIndex(p => p.id === id);
        if (index > -1) {
          this.payments.splice(index, 1);
          this.modalService.showSuccess('Pago Eliminado', 'El pago ha sido eliminado correctamente.');
          if (this.selectedPayment?.id === id) {
            this.closeModal();
          }
        }
      }
    );
  }
}