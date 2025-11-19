import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { ModalService, ModalConfig } from '../../services/modal.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-modal',
  templateUrl: './modal.html',
  styleUrls: ['./modal.scss'],
  standalone: false
})
export class Modal implements OnInit, OnDestroy {
  modalConfig: ModalConfig | null = null;
  showModal = false;
  private subscription: Subscription = new Subscription();

  constructor(private modalService: ModalService) {}

  ngOnInit(): void {
    this.subscription = this.modalService.modal$.subscribe(config => {
      this.modalConfig = config;
      this.showModal = config !== null;
      this.toggleBodyScroll(this.showModal);
    });
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
    this.toggleBodyScroll(false);
  }

  private toggleBodyScroll(disable: boolean): void {
    if (disable) {
      document.body.style.overflow = 'hidden';
      document.body.style.paddingRight = this.getScrollbarWidth() + 'px';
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
    if (this.showModal) {
      this.toggleBodyScroll(true);
    }
  }

  closeModal(): void {
    this.modalService.hide();
  }

  confirm(): void {
    if (this.modalConfig?.onConfirm) {
      this.modalConfig.onConfirm();
    }
    this.closeModal();
  }

  cancel(): void {
    if (this.modalConfig?.onCancel) {
      this.modalConfig.onCancel();
    }
    this.closeModal();
  }

  getHeaderClass(): string {
    if (!this.modalConfig) return '';
    switch (this.modalConfig.type) {
      case 'success': return 'green';
      case 'error': return 'red';
      case 'warning': return 'orange';
      case 'info': return 'blue';
      default: return '';
    }
  }

  getIconClass(): string {
    if (!this.modalConfig) return '';
    switch (this.modalConfig.type) {
      case 'success': return 'check circle';
      case 'error': return 'times circle';
      case 'warning': return 'exclamation triangle';
      case 'info': return 'info circle';
      default: return 'info circle';
    }
  }
}

