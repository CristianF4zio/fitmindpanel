import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.scss'],
  standalone: false
})
export class Sidebar implements OnInit, OnDestroy {
  userEmail = '';
  activeMenu = 'dashboard';
  private userSubscription: Subscription = new Subscription();

  @Input() isMobileOpen: boolean = false;
  @Output() closeMenu = new EventEmitter<void>();

  menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'home', route: '/' },
    { id: 'users', label: 'Usuarios', icon: 'user', route: '/users' },
    { id: 'routines', label: 'Rutinas', icon: 'dumbbell', route: '/routines' },
    { id: 'recipes', label: 'Recetas', icon: 'utensils', route: '/recipes' },
    { id: 'diets', label: 'Dietas', icon: 'apple', route: '/diets' },
    { id: 'articles', label: 'Artículos', icon: 'newspaper', route: '/articles' },
    { id: 'chats', label: 'Chats', icon: 'comments', route: '/chats' },
    { id: 'payments', label: 'Pagos', icon: 'credit card', route: '/payments' }
  ];

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.userSubscription = this.authService.userProfile$.subscribe(profile => {
      if (profile) {
        this.userEmail = profile.email;
      } else {
        const user = this.authService.getCurrentUser();
        if (user) {
          this.userEmail = user.email || '';
        }
      }
    });

    // Actualizar menú activo según la ruta
    this.router.events.subscribe(() => {
      const currentRoute = this.router.url.split('?')[0];
      const activeItem = this.menuItems.find(item => {
        if (item.route === '/') {
          return currentRoute === '/' || currentRoute === '';
        }
        return currentRoute.startsWith(item.route);
      });
      if (activeItem) {
        this.activeMenu = activeItem.id;
      }
    });
  }

  ngOnDestroy(): void {
    this.userSubscription.unsubscribe();
  }

  selectMenu(menuId: string, route?: string): void {
    this.activeMenu = menuId;
    if (route) {
      this.router.navigate([route]);
    }
    // Cerrar menú móvil al seleccionar
    if (window.innerWidth <= 768) {
      this.closeMenu.emit();
    }
  }

  async logout(): Promise<void> {
    try {
      await this.authService.logout();
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  }
}
