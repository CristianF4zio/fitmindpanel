import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Login } from './components/login/login';
import { CreateUser } from './components/create-user/create-user';
import { Dashboard } from './components/dashboard/dashboard';
import { Users } from './components/users/users';
import { Routines } from './components/routines/routines';
import { Recipes } from './components/recipes/recipes';
import { Diets } from './components/diets/diets';
import { Articles } from './components/articles/articles';
import { Chats } from './components/chats/chats';
import { Payments } from './components/payments/payments';
import { AuthGuard } from './guards/auth.guard';

const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'create-user', component: CreateUser, canActivate: [AuthGuard] },
  { path: '', component: Dashboard, canActivate: [AuthGuard] },
  { path: 'users', component: Users, canActivate: [AuthGuard] },
  { path: 'routines', component: Routines, canActivate: [AuthGuard] },
  { path: 'routines/new', component: Routines, canActivate: [AuthGuard] },
  { path: 'routines/:id/edit', component: Routines, canActivate: [AuthGuard] },
  { path: 'routines/:id', component: Routines, canActivate: [AuthGuard] },
  { path: 'recipes', component: Recipes, canActivate: [AuthGuard] },
  { path: 'recipes/:id', component: Recipes, canActivate: [AuthGuard] },
  { path: 'recipes/:id/edit', component: Recipes, canActivate: [AuthGuard] },
  { path: 'diets', component: Diets, canActivate: [AuthGuard] },
  { path: 'diets/:id', component: Diets, canActivate: [AuthGuard] },
  { path: 'diets/:id/edit', component: Diets, canActivate: [AuthGuard] },
  { path: 'articles', component: Articles, canActivate: [AuthGuard] },
  { path: 'articles/new', component: Articles, canActivate: [AuthGuard] },
  { path: 'articles/:id/edit', component: Articles, canActivate: [AuthGuard] },
  { path: 'chats', component: Chats, canActivate: [AuthGuard] },
  { path: 'chats/:id', component: Chats, canActivate: [AuthGuard] },
  { path: 'payments', component: Payments, canActivate: [AuthGuard] },
  { path: '**', redirectTo: '/login' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRouting { }
