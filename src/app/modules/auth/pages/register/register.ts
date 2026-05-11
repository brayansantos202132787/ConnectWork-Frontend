import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../../core/services/auth';
import { RegisterRequest } from '../../../../core/models/usuario';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="auth-container">
      <div class="auth-card">

        <div class="auth-header">
          <span class="logo">⚡</span>
          <h1>ConnectWork</h1>
          <p>Crea tu cuenta</p>
        </div>

        <!-- Selector de tipo -->
        @if (!tipoSeleccionado()) {
          <div class="tipo-selector">
            <p class="tipo-label">¿Cómo deseas registrarte?</p>
            <div class="tipo-opciones">
              <button
                class="tipo-btn"
                (click)="seleccionarTipo('CLIENTE')">
                <span>🏢</span>
                <strong>Cliente</strong>
                <small>Publico proyectos y contrato freelancers</small>
              </button>
              <button
                class="tipo-btn"
                (click)="seleccionarTipo('FREELANCER')">
                <span>💼</span>
                <strong>Freelancer</strong>
                <small>Ofrezco servicios y aplico a proyectos</small>
              </button>
            </div>
          </div>
        }

        <!-- Formulario -->
        @if (tipoSeleccionado()) {
          <div class="tipo-badge">
            {{ data.tipoUsuario === 'CLIENTE' ? '🏢 Cliente' : '💼 Freelancer' }}
            <button class="cambiar-tipo" (click)="tipoSeleccionado.set(false)">
              Cambiar
            </button>
          </div>

          @if (error()) {
            <div class="error-alert">⚠️ {{ error() }}</div>
          }

          @if (exito()) {
            <div class="success-alert">✅ {{ exito() }}</div>
          }

          <form (ngSubmit)="register()">
            <div class="form-group">
              <label>Nombre completo</label>
              <input
                type="text"
                [(ngModel)]="data.nombreCompleto"
                name="nombreCompleto"
                placeholder="Tu nombre completo"
                required />
            </div>

            <div class="form-group">
              <label>Nombre de usuario</label>
              <input
                type="text"
                [(ngModel)]="data.nombreUsuario"
                name="nombreUsuario"
                placeholder="usuario123"
                required />
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Correo electrónico</label>
                <input
                  type="email"
                  [(ngModel)]="data.correo"
                  name="correo"
                  placeholder="correo@email.com"
                  required />
              </div>
              <div class="form-group">
                <label>Teléfono</label>
                <input
                  type="tel"
                  [(ngModel)]="data.telefono"
                  name="telefono"
                  placeholder="12345678"
                  required />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>CUI</label>
                <input
                  type="text"
                  [(ngModel)]="data.cui"
                  name="cui"
                  placeholder="0000 00000 0000"
                  required />
              </div>
              <div class="form-group">
                <label>Fecha de nacimiento</label>
                <input
                  type="date"
                  [(ngModel)]="data.fechaNacimiento"
                  name="fechaNacimiento"
                  required />
              </div>
            </div>

            <div class="form-group">
              <label>Contraseña</label>
              <input
                type="password"
                [(ngModel)]="data.passwordHash"
                name="password"
                placeholder="Mínimo 6 caracteres"
                required />
            </div>

            <button
              type="submit"
              class="btn-primary btn-full"
              [disabled]="loading()">
              {{ loading() ? 'Registrando...' : 'Crear cuenta' }}
            </button>
          </form>

          <p class="auth-footer">
            ¿Ya tienes cuenta?
            <a routerLink="/login">Inicia sesión</a>
          </p>
        }

      </div>
    </div>
  `,
  styles: [`
    .auth-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4f46e5 100%);
      padding: 1rem;
    }
    .auth-card {
      background: white;
      border-radius: 16px;
      padding: 2.5rem;
      width: 100%;
      max-width: 520px;
      box-shadow: 0 25px 60px rgba(0,0,0,0.3);
    }
    .auth-header {
      text-align: center;
      margin-bottom: 1.5rem;
    }
    .logo {
      font-size: 2.5rem;
      display: block;
      margin-bottom: 0.5rem;
    }
    h1 {
      font-size: 1.6rem;
      font-weight: 800;
      color: #1e1b4b;
    }
    .auth-header p { color: #6b7280; font-size: 0.9rem; }
    .tipo-label {
      text-align: center;
      font-weight: 600;
      color: #374151;
      margin-bottom: 1rem;
    }
    .tipo-opciones {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
      margin-bottom: 1rem;
    }
    .tipo-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
      padding: 1.5rem 1rem;
      border: 2px solid #e0e7ff;
      border-radius: 12px;
      background: white;
      cursor: pointer;
      transition: all 0.2s;
    }
    .tipo-btn:hover {
      border-color: #6366f1;
      background: #f5f3ff;
    }
    .tipo-btn span { font-size: 2rem; }
    .tipo-btn strong { color: #1e1b4b; }
    .tipo-btn small { color: #6b7280; font-size: 0.75rem; text-align: center; }
    .tipo-badge {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: #e0e7ff;
      padding: 0.5rem 1rem;
      border-radius: 8px;
      margin-bottom: 1rem;
      font-weight: 600;
      color: #4f46e5;
    }
    .cambiar-tipo {
      background: none;
      border: none;
      color: #6366f1;
      cursor: pointer;
      font-size: 0.8rem;
      text-decoration: underline;
    }
    .error-alert {
      background: #fef2f2;
      border: 1px solid #fecaca;
      color: #dc2626;
      padding: 0.75rem;
      border-radius: 8px;
      margin-bottom: 1rem;
      font-size: 0.9rem;
    }
    .success-alert {
      background: #d1fae5;
      border: 1px solid #a7f3d0;
      color: #065f46;
      padding: 0.75rem;
      border-radius: 8px;
      margin-bottom: 1rem;
      font-size: 0.9rem;
    }
    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
      margin-bottom: 0.75rem;
    }
    .form-group label {
      font-size: 0.82rem;
      font-weight: 600;
      color: #374151;
    }
    .form-group input {
      padding: 0.6rem 0.9rem;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      font-size: 0.9rem;
      outline: none;
      transition: border 0.2s;
    }
    .form-group input:focus {
      border-color: #6366f1;
      box-shadow: 0 0 0 3px rgba(99,102,241,0.1);
    }
    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.75rem;
    }
    .btn-primary {
      padding: 0.75rem;
      background: #6366f1;
      color: white;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
      font-size: 0.95rem;
      margin-top: 0.5rem;
      transition: background 0.2s;
    }
    .btn-full { width: 100%; }
    .btn-primary:hover:not(:disabled) { background: #4f46e5; }
    .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .auth-footer {
      text-align: center;
      margin-top: 1rem;
      font-size: 0.9rem;
      color: #6b7280;
    }
    .auth-footer a {
      color: #6366f1;
      font-weight: 600;
      text-decoration: none;
    }
  `]
})
export class RegisterComponent {
  private authService = inject(AuthService);
  private router      = inject(Router);

  data: RegisterRequest = {
    nombreCompleto:  '',
    nombreUsuario:   '',
    passwordHash:    '',
    correo:          '',
    telefono:        '',
    cui:             '',
    fechaNacimiento: '',
    tipoUsuario:     'CLIENTE'
  };

  loading         = signal(false);
  error           = signal('');
  exito           = signal('');
  tipoSeleccionado = signal(false);

  seleccionarTipo(tipo: 'CLIENTE' | 'FREELANCER'): void {
    this.data.tipoUsuario = tipo;
    this.tipoSeleccionado.set(true);
  }

  register(): void {
    if (!this.data.nombreCompleto || !this.data.nombreUsuario ||
        !this.data.passwordHash   || !this.data.correo) {
      this.error.set('Completa todos los campos obligatorios');
      return;
    }
    if (this.data.passwordHash.length < 6) {
      this.error.set('La contraseña debe tener mínimo 6 caracteres');
      return;
    }

    this.loading.set(true);
    this.error.set('');

    this.authService.register(this.data).subscribe({
      next: () => {
        this.loading.set(false);
        this.exito.set('Cuenta creada exitosamente. Redirigiendo...');
        setTimeout(() => this.router.navigate(['/login']), 2000);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.message ?? 'Error al registrar');
      }
    });
  }
}