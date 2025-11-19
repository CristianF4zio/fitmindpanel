import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { FirebaseService } from './services/firebase.service';
import { AuthService } from './services/auth.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: false
})
export class AppComponent implements OnInit {
  title = 'FitMind Panel';
  firebaseConnected = false;
  showSidebar = false;
  mobileMenuOpen = false;

  constructor(
    private firebaseService: FirebaseService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.firebaseConnected = this.firebaseService.isConnected();
    
    // Verificar si debe mostrar el sidebar según la ruta
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.checkShowSidebar();
        // Cerrar menú móvil al navegar
        this.mobileMenuOpen = false;
      });
    
    this.checkShowSidebar();
  }

  private checkShowSidebar(): void {
    const currentRoute = this.router.url;
    this.showSidebar = currentRoute !== '/login';
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen = false;
  }
}
