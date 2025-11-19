import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss'],
  standalone: false
})
export class Dashboard implements OnInit {
  // Estadísticas - datos estáticos calculados
  stats = {
    totalUsers: 5,
    activeUsers: 3,
    totalRoutines: 3,
    totalRecipes: 3,
    totalDiets: 3,
    publishedArticles: 2,
    totalArticles: 4,
    unreadChats: 3,
    totalChats: 5,
    monthlyRevenue: 579.97,
    totalPayments: 5,
    completedPayments: 3
  };

  recentUsers = [
    { name: 'Juan Pérez', email: 'juan.perez@nexledger.com', role: 'Administrador', date: '2024-01-15' },
    { name: 'María García', email: 'maria.garcia@nexledger.com', role: 'Gerente', date: '2024-01-14' },
    { name: 'Carlos López', email: 'carlos.lopez@nexledger.com', role: 'Empleado', date: '2024-01-13' }
  ];

  recentPayments = [
    { user: 'Juan Pérez', amount: 99.99, date: '2024-01-15', status: 'completed' },
    { user: 'María García', amount: 149.99, date: '2024-01-14', status: 'pending' },
    { user: 'Carlos López', amount: 79.99, date: '2024-01-13', status: 'completed' }
  ];

  constructor(private router: Router) {}

  ngOnInit(): void {
  }

  goToSection(route: string): void {
    this.router.navigate([route]);
  }
}

