import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut,
  User,
  onAuthStateChanged
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { FirebaseService } from './firebase.service';
import { BehaviorSubject, Observable } from 'rxjs';

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  role: 'administrador' | 'entrenador' | 'supervisor';
  createdAt: Date;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  private userProfileSubject = new BehaviorSubject<UserProfile | null>(null);
  public userProfile$ = this.userProfileSubject.asObservable();

  constructor(
    private firebaseService: FirebaseService,
    private router: Router
  ) {
    this.initAuthStateListener();
  }

  private initAuthStateListener(): void {
    onAuthStateChanged(this.firebaseService.getAuth(), async (user) => {
      this.currentUserSubject.next(user);
      if (user) {
        await this.loadUserProfile(user.uid);
      } else {
        this.userProfileSubject.next(null);
      }
    });
  }

  async login(email: string, password: string): Promise<void> {
    try {
      const auth = this.firebaseService.getAuth();
      await signInWithEmailAndPassword(auth, email, password);
      const user = auth.currentUser;
      if (user) {
        await this.loadUserProfile(user.uid);
      }
    } catch (error: any) {
      throw new Error(this.getErrorMessage(error.code));
    }
  }

  async logout(): Promise<void> {
    try {
      const auth = this.firebaseService.getAuth();
      await signOut(auth);
      this.userProfileSubject.next(null);
      this.router.navigate(['/login']);
    } catch (error: any) {
      throw new Error('Error al cerrar sesión');
    }
  }

  async isAuthenticated(): Promise<boolean> {
    const user = this.firebaseService.getAuth().currentUser;
    return user !== null;
  }

  isAuthenticatedSync(): boolean {
    const user = this.firebaseService.getAuth().currentUser;
    return user !== null;
  }

  getCurrentUser(): User | null {
    return this.firebaseService.getAuth().currentUser;
  }

  async loadUserProfile(uid: string): Promise<void> {
    try {
      const db = this.firebaseService.getFirestore();
      const userDoc = await getDoc(doc(db, 'users', uid));
      
      if (userDoc.exists()) {
        const data = userDoc.data();
        this.userProfileSubject.next({
          uid,
          email: data['email'],
          displayName: data['displayName'],
          role: data['role'],
          createdAt: data['createdAt']?.toDate() || new Date()
        });
      }
    } catch (error) {
      console.error('Error al cargar perfil de usuario:', error);
    }
  }

  private getErrorMessage(code: string): string {
    const errorMessages: { [key: string]: string } = {
      'auth/user-not-found': 'Usuario no encontrado',
      'auth/wrong-password': 'Contraseña incorrecta',
      'auth/invalid-email': 'Email inválido',
      'auth/user-disabled': 'Usuario deshabilitado',
      'auth/too-many-requests': 'Demasiados intentos. Intenta más tarde',
      'auth/network-request-failed': 'Error de conexión'
    };
    return errorMessages[code] || 'Error al iniciar sesión';
  }
}
