import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../../core/services/auth';
import { LoginRequest } from '../../../../core/models/usuario';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="auth-container">
      <div class="auth-card">

        <div class="auth-header">
          <span class="logo">⚡</span>
          <h1>ConnectWork</h1>
          <p>Inicia sesión en tu cuenta</p>
        </div>

        @if (error()) {
          <div class="error-alert">
            ⚠️ {{ error() }}
          </div>
        }

        <form (ngSubmit)="login()">
          <div class="form-group">
            <label>Usuario</label>
            <input
              type="text"
              [(ngModel)]="credentials.nombreUsuario"
              name="nombreUsuario"
              placeholder="Tu nombre de usuario"
              required />
          </div>

          <div class="form-group">
            <label>Contraseña</label>
            <div class="input-password">
              <input
                [type]="showPassword() ? 'text' : 'password'"
                [(ngModel)]="credentials.password"
                name="password"
                placeholder="Tu contraseña"
                required />
              <button
                type="button"
                class="toggle-pass"
                (click)="showPassword.set(!showPassword())">
                {{ showPassword() ? '🙈' : '👁️' }}
              </button>
            </div>
          </div>

          <button
            type="submit"
            class="btn-primary btn-full"
            [disabled]="loading()">
            {{ loading() ? 'Iniciando sesión...' : 'Iniciar sesión' }}
          </button>
        </form>

        <p class="auth-footer">
          ¿No tienes cuenta?
          <a routerLink="/register">Regístrate aquí</a>
        </p>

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
      max-width: 420px;
      box-shadow: 0 25px 60px rgba(0,0,0,0.3);
    }
    .auth-header {
      text-align: center;
      margin-bottom: 2rem;
    }
    .logo {
      font-size: 3rem;
      display: block;
      margin-bottom: 0.5rem;
    }
    h1 {
      font-size: 1.8rem;
      font-weight: 800;
      color: #1e1b4b;
      margin-bottom: 0.25rem;
    }
    .auth-header p {
      color: #6b7280;
      font-size: 0.9rem;
    }
    .error-alert {
      background: #fef2f2;
      border: 1px solid #fecaca;
      color: #dc2626;
      padding: 0.75rem 1rem;
      border-radius: 8px;
      margin-bottom: 1rem;
      font-size: 0.9rem;
    }
    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
      margin-bottom: 1rem;
    }
    .form-group label {
      font-size: 0.85rem;
      font-weight: 600;
      color: #374151;
    }
    .form-group input {
      padding: 0.7rem 1rem;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      font-size: 0.9rem;
      outline: none;
      transition: border 0.2s;
      width: 100%;
    }
    .form-group input:focus {
      border-color: #6366f1;
      box-shadow: 0 0 0 3px rgba(99,102,241,0.1);
    }
    .input-password {
      position: relative;
    }
    .toggle-pass {
      position: absolute;
      right: 0.75rem;
      top: 50%;
      transform: translateY(-50%);
      background: none;
      border: none;
      cursor: pointer;
      font-size: 1rem;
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
      transition: background 0.2s;
    }
    .btn-full { width: 100%; }
    .btn-primary:hover:not(:disabled) { background: #4f46e5; }
    .btn-primary:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .auth-footer {
      text-align: center;
      margin-top: 1.5rem;
      font-size: 0.9rem;
      color: #6b7280;
    }
    .auth-footer a {
      color: #6366f1;
      font-weight: 600;
      text-decoration: none;
    }
    .auth-footer a:hover { text-decoration: underline; }
  `]
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router      = inject(Router);

  credentials: LoginRequest = { nombreUsuario: '', password: '' };
  loading      = signal(false);
  error        = signal('');
  showPassword = signal(false);

  login(): void {
    if (!this.credentials.nombreUsuario || !this.credentials.password) {
      this.error.set('Completa todos los campos');
      return;
    }

    this.loading.set(true);
    this.error.set('');

    this.authService.login(this.credentials).subscribe({
      next: (response) => {
        this.loading.set(false);
        const role = response.data.tipo;
        const rutas: Record<string, string> = {
          'ADMINISTRADOR': '/admin/dashboard',
          'CLIENTE':       '/cliente/dashboard',
          'FREELANCER':    '/freelancer/dashboard'
        };
        this.router.navigate([rutas[role] ?? '/login']);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.message ?? 'Credenciales incorrectas');
      }
    });
  }
}