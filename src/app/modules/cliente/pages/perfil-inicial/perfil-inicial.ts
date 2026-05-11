import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { UsuarioService } from '../../../../core/services/usuario';
import { PerfilCliente } from '../../../../core/models/perfil';

@Component({
  selector: 'app-perfil-inicial',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="perfil-container">
      <div class="perfil-card">

        <div class="perfil-header">
          <span>🏢</span>
          <h2>Completa tu perfil</h2>
          <p>Necesitamos más información para que puedas publicar proyectos</p>
        </div>

        @if (error()) {
          <div class="error-alert">⚠️ {{ error() }}</div>
        }

        <form (ngSubmit)="guardar()">
          <div class="form-group">
            <label>Descripción de tu empresa o perfil</label>
            <textarea
              [(ngModel)]="perfil.descripcionEmpresa"
              name="descripcion"
              rows="4"
              placeholder="Cuéntanos sobre tu empresa o lo que haces..."
              required></textarea>
          </div>

          <div class="form-group">
            <label>Sector o industria</label>
            <select [(ngModel)]="perfil.sector" name="sector" required>
              <option value="">Selecciona un sector</option>
              @for (s of sectores; track s) {
                <option [value]="s">{{ s }}</option>
              }
            </select>
          </div>

          <div class="form-group">
            <label>Sitio web <span class="opcional">(opcional)</span></label>
            <input
              type="url"
              [(ngModel)]="perfil.sitioWeb"
              name="sitioWeb"
              placeholder="https://miempresa.com" />
          </div>

          <button
            type="submit"
            class="btn-primary btn-full"
            [disabled]="loading()">
            {{ loading() ? 'Guardando...' : 'Guardar y continuar' }}
          </button>
        </form>

      </div>
    </div>
  `,
  styles: [`
    .perfil-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f5f3ff;
      padding: 2rem;
    }
    .perfil-card {
      background: white;
      border-radius: 16px;
      padding: 2.5rem;
      width: 100%;
      max-width: 520px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.1);
    }
    .perfil-header {
      text-align: center;
      margin-bottom: 2rem;
    }
    .perfil-header span { font-size: 3rem; display: block; margin-bottom: 0.5rem; }
    .perfil-header h2 { color: #1e1b4b; font-size: 1.5rem; margin-bottom: 0.25rem; }
    .perfil-header p { color: #6b7280; font-size: 0.9rem; }
    .error-alert {
      background: #fef2f2;
      border: 1px solid #fecaca;
      color: #dc2626;
      padding: 0.75rem;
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
    .opcional { color: #9ca3af; font-weight: 400; }
    .form-group input,
    .form-group select,
    .form-group textarea {
      padding: 0.7rem 1rem;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      font-size: 0.9rem;
      outline: none;
      transition: border 0.2s;
      font-family: inherit;
    }
    .form-group input:focus,
    .form-group select:focus,
    .form-group textarea:focus {
      border-color: #6366f1;
      box-shadow: 0 0 0 3px rgba(99,102,241,0.1);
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
    .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
  `]
})
export class PerfilInicialComponent {
  private usuarioService = inject(UsuarioService);
  private router         = inject(Router);

  perfil: PerfilCliente = {
    idUsuario: 0,
    descripcionEmpresa: '',
    sector: '',
    sitioWeb: ''
  };

  loading = signal(false);
  error   = signal('');

  sectores = [
    'Tecnología', 'Marketing Digital', 'Diseño Gráfico',
    'Educación', 'Salud', 'Finanzas', 'Comercio',
    'Construcción', 'Turismo', 'Otro'
  ];

  guardar(): void {
    if (!this.perfil.descripcionEmpresa || !this.perfil.sector) {
      this.error.set('La descripción y el sector son obligatorios');
      return;
    }
    this.loading.set(true);
    this.error.set('');

    this.usuarioService.crearPerfilCliente(this.perfil).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/cliente/dashboard']);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.message ?? 'Error al guardar el perfil');
      }
    });
  }
}