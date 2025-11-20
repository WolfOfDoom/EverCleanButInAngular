import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  templateUrl: './auth.html',
  styleUrl: './auth.css',
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
})
export class AuthComponent {
  modo: 'login' | 'register' = 'login';

  formLogin: FormGroup;
  formRegister: FormGroup;
  mensaje = '';

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {
    this.formLogin = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      pass: ['', [Validators.required]],
    });

    this.formRegister = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      pass: ['', [Validators.required, Validators.minLength(6)]],
      role: ['usuario'],
    });
  }

  get fL() {
    return this.formLogin.controls;
  }
  get fR() {
    return this.formRegister.controls;
  }

  cambiarModo(m: 'login' | 'register') {
    this.modo = m;
    this.mensaje = '';
  }

  onSubmitLogin() {
    this.mensaje = '';

    if (this.formLogin.invalid) {
      this.mensaje = 'Por favor completa todos los campos.';
      this.formLogin.markAllAsTouched();
      return;
    }

    const { email, pass } = this.formLogin.value;
    const error = this.auth.login(email, pass);

    if (error) {
      this.mensaje = error;
      return;
    }

    alert('Sesión iniciada correctamente.');
    this.router.navigateByUrl('/catalogo');
  }

  onSubmitRegister() {
    this.mensaje = '';

    if (this.formRegister.invalid) {
      this.mensaje = 'Completa todos los campos correctamente.';
      this.formRegister.markAllAsTouched();
      return;
    }

    const { name, email, pass, role } = this.formRegister.value;
    const error = this.auth.register({
      name,
      email,
      password: pass,
      role,
    });

    if (error) {
      this.mensaje = error;
      return;
    }

    alert('Cuenta creada. Ahora inicia sesión.');
    this.cambiarModo('login');
    this.formLogin.patchValue({ email, pass: '' });
  }
}
