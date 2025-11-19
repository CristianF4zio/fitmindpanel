import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideFirestore, getFirestore } from '@angular/fire/firestore';
import { provideAuth, getAuth } from '@angular/fire/auth';

import { AppComponent } from './app.component';
import { Sidebar } from './components/sidebar/sidebar';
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
import { Modal } from './components/modal/modal';
import { DynamicTable } from './components/dynamic-table/dynamic-table';
import { AppRouting } from './app-routing.module';
import { FirebaseService } from './services/firebase.service';
import { environment } from '../environments/environment';

@NgModule({
  declarations: [
    AppComponent,
    Sidebar,
    Login,
    CreateUser,
    Dashboard,
    Users,
    Routines,
    Recipes,
    Diets,
    Articles,
    Chats,
    Payments,
    Modal,
    DynamicTable
  ],
  imports: [
    BrowserModule,
    CommonModule,
    BrowserAnimationsModule,
    FormsModule,
    ReactiveFormsModule,
    AppRouting
  ],
  providers: [
    provideFirebaseApp(() => initializeApp(environment.firebase)),
    provideFirestore(() => getFirestore()),
    provideAuth(() => getAuth()),
    FirebaseService
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }