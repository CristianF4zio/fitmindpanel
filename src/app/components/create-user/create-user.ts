import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService, CreateUserData } from '../../services/user.service';
import { ModalService } from '../../services/modal.service';

@Component({
  selector: 'app-create-user',
  templateUrl: './create-user.html',
  styleUrls: ['./create-user.scss'],
  standalone: false
})
export class CreateUser implements OnInit {
  createUserForm: FormGroup;
  loading = false;
  successMessage = '';
  errorMessage = '';
  
  roles = [
    { value: 'administrador', label: 'Administrador' },
    { value: 'entrenador', label: 'Entrenador' },
    { value: 'supervisor', label: 'Supervisor' }
  ];

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private router: Router,
    private modalService: ModalService
  ) {
    this.createUserForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      displayName: ['', [Validators.required, Validators.minLength(3)]],
      role: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {}


  async onSubmit(): Promise<void> {
    if (this.createUserForm.invalid) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const formValue = this.createUserForm.value;
    const userData: CreateUserData = {
      email: formValue.email,
      password: formValue.password,
      displayName: formValue.displayName,
      role: formValue.role
    };

    try {
      await this.userService.createUser(userData);
      this.createUserForm.reset();
      this.modalService.showSuccess('Usuario Creado', 'El usuario ha sido creado exitosamente', () => {
        this.router.navigate(['/']);
      });
    } catch (error: any) {
      this.errorMessage = error.message || 'Error al crear usuario';
      this.modalService.showError('Error al Crear Usuario', error.message || 'Error al crear usuario');
    } finally {
      this.loading = false;
    }
  }
}