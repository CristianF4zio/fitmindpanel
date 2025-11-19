import { Injectable } from '@angular/core';
import { 
  createUserWithEmailAndPassword,
  User as FirebaseUser
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { FirebaseService } from './firebase.service';
import { AuthService, UserProfile } from './auth.service';

export interface CreateUserData {
  email: string;
  password: string;
  displayName: string;
  role: 'administrador' | 'entrenador' | 'supervisor';
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  constructor(
    private firebaseService: FirebaseService,
    private authService: AuthService
  ) {}

  async createUser(userData: CreateUserData): Promise<void> {
    try {
      const auth = this.firebaseService.getAuth();
      
      // Crear usuario en Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        userData.email,
        userData.password
      );

      const user = userCredential.user;

      // Crear perfil en Firestore
      const db = this.firebaseService.getFirestore();
      const userProfile: UserProfile = {
        uid: user.uid,
        email: userData.email,
        displayName: userData.displayName,
        role: userData.role,
        createdAt: new Date()
      };

      await setDoc(doc(db, 'users', user.uid), {
        ...userProfile,
        createdAt: new Date()
      });

    } catch (error: any) {
      throw new Error(this.getErrorMessage(error.code));
    }
  }

  private getErrorMessage(code: string): string {
    const errorMessages: { [key: string]: string } = {
      'auth/email-already-in-use': 'El email ya está en uso',
      'auth/invalid-email': 'Email inválido',
      'auth/weak-password': 'La contraseña es muy débil',
      'auth/operation-not-allowed': 'Operación no permitida'
    };
    return errorMessages[code] || 'Error al crear usuario';
  }
}
