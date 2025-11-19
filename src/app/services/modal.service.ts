import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface ModalConfig {
  title: string;
  message: string;
  type?: 'info' | 'success' | 'warning' | 'error';
  confirmText?: string;
  cancelText?: string;
  showCancel?: boolean;
  onConfirm?: () => void;
  onCancel?: () => void;
}

@Injectable({
  providedIn: 'root'
})
export class ModalService {
  private modalSubject = new BehaviorSubject<ModalConfig | null>(null);
  public modal$ = this.modalSubject.asObservable();

  show(config: ModalConfig): void {
    this.modalSubject.next(config);
  }

  hide(): void {
    this.modalSubject.next(null);
  }

  showSuccess(title: string, message: string, onConfirm?: () => void): void {
    this.show({
      title,
      message,
      type: 'success',
      confirmText: 'Aceptar',
      showCancel: false,
      onConfirm
    });
  }

  showError(title: string, message: string, onConfirm?: () => void): void {
    this.show({
      title,
      message,
      type: 'error',
      confirmText: 'Aceptar',
      showCancel: false,
      onConfirm
    });
  }

  showConfirm(title: string, message: string, onConfirm?: () => void, onCancel?: () => void): void {
    this.show({
      title,
      message,
      type: 'warning',
      confirmText: 'Confirmar',
      cancelText: 'Cancelar',
      showCancel: true,
      onConfirm,
      onCancel
    });
  }

  showInfo(title: string, message: string, onConfirm?: () => void): void {
    this.show({
      title,
      message,
      type: 'info',
      confirmText: 'Aceptar',
      showCancel: false,
      onConfirm
    });
  }
}
