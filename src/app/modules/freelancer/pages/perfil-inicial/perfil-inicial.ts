import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { UsuarioService } from '../../../../core/services/usuario';
import { HabilidadService } from '../../../../core/services/habilidad';
import { Habilidad } from '../../../../core/models/habilidad';
import { PerfilFreelancer } from '../../../../core/models/perfil';

@Component({
  selector: 'app-perfil-inicial',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="perfil-container">
      <div class="perfil-card">

        <div class="perfil-header">
          <span>💼</span>
          <h2>Completa tu perfil profesional</h2>
          <p>Esta información será visible para los clientes</p>
        </div>

        @if (error()) {
          <div class="error-alert">⚠️ {{ error() }}</div>
        }

        <form (ngSubmit)="guardar()">
          <div class="form-group">
            <label>Biografía profesional</label>
            <textarea
              [(ngModel)]="perfil.biografia"
              name="biografia"
              rows="4"
              placeholder="Cuéntanos sobre tu experiencia y habilidades..."
              required></textarea>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Nivel de experiencia</label>
              <select [(ngModel)]="perfil.nivelExperiencia" name="nivel" required>
                <option value="">Selecciona tu nivel</option>
                <option value="Junior">Junior</option>
                <option value="Semi-Senior">Semi-Senior</option>
                <option value="Senior">Senior</option>
              </select>
            </div>
            <div class="form-group">
              <label>Tarifa por hora (Q)</label>
              <input
                type="number"
                [(ngModel)]="perfil.tarifaHora"
                name="tarifa"
                min="1"
                placeholder="0.00"
                required />
            </div>
          </div>

          <div class="form-group">
            <label>Habilidades <span class="req">*selecciona al menos una</span></label>
            <div class="habilidades-grid">
              @for (h of habilidades(); track h.idHabilidad) {
                <label class="habilidad-check"
                  [class.selected]="perfil.habilidades.includes(h.idHabilidad)">
                  <input
                    type="checkbox"
                    [value]="h.idHabilidad"
                    (change)="toggleHabilidad(h.idHabilidad, $event)" />
                  {{ h.nombre }}
                </label>
              }
            </div>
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
      background: #f0fdf4;
      padding: 2rem;
    }
    .perfil-card {
      background: white;
      border-radius: 16px;
      padding: 2.5rem;
      width: 100%;
      max-width: 580px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.1);
    }
    .perfil-header {
      text-align: center;
      margin-bottom: 2rem;
    }
    .perfil-header span { font-size: 3rem; display: block; margin-bottom: 0.5rem; }
    .perfil-header h2 { color: #1e1b4b; font-size: 1.4rem; margin-bottom: 0.25rem; }
    .perfil-header p { color: #6b7280; font-size: 0.9rem; }
    .error-alert {
      background: #fef2f2;
      border: 1px solid #fecaca;
      color: #dc2626;
      padding: 0.75rem;
      border-radius: 8px;
      margin-bottom: 1rem;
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
    .req { color: #9ca3af; font-weight: 400; font-size: 0.8rem; }
    .form-group input,
    .form-group select,
    .form-group textarea {
      padding: 0.7rem 1rem;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      font-size: 0.9rem;
      outline: none;
      font-family: inherit;
      transition: border 0.2s;
    }
    .form-group input:focus,
    .form-group select:focus,
    .form-group textarea:focus {
      border-color: #059669;
      box-shadow: 0 0 0 3px rgba(5,150,105,0.1);
    }
    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }
    .habilidades-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-top: 0.25rem;
    }
    .habilidad-check {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.4rem 0.9rem;
      border: 1px solid #d1d5db;
      border-radius: 20px;
      cursor: pointer;
      font-size: 0.85rem;
      transition: all 0.2s;
    }
    .habilidad-check.selected {
      border-color: #059669;
      background: #d1fae5;
      color: #065f46;
    }
    .btn-primary {
      padding: 0.75rem;
      background: #059669;
      color: white;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
      font-size: 0.95rem;
      transition: background 0.2s;
      margin-top: 0.5rem;
    }
    .btn-full { width: 100%; }
    .btn-primary:hover:not(:disabled) { background: #047857; }
    .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
  `]
})
export class PerfilInicialComponent implements OnInit {
  private usuarioService  = inject(UsuarioService);
  private habilidadService = inject(HabilidadService);
  private router           = inject(Router);

  perfil: PerfilFreelancer = {
    idUsuario: 0,
    biografia: '',
    nivelExperiencia: 'Junior',
    tarifaHora: 0,
    habilidades: []
  };

  habilidades = signal<Habilidad[]>([]);
  loading     = signal(false);
  error       = signal('');

  ngOnInit(): void {
    this.habilidadService.getTodas().subscribe(r => {
      this.habilidades.set(r.data ?? []);
    });
  }

  toggleHabilidad(id: number, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    if (checked) {
      this.perfil.habilidades = [...this.perfil.habilidades, id];
    } else {
      this.perfil.habilidades = this.perfil.habilidades.filter(h => h !== id);
    }
  }

  guardar(): void {
    if (!this.perfil.biografia || !this.perfil.nivelExperiencia || !this.perfil.tarifaHora) {
      this.error.set('Completa todos los campos obligatorios');
      return;
    }
    if (this.perfil.habilidades.length === 0) {
      this.error.set('Selecciona al menos una habilidad');
      return;
    }
    this.loading.set(true);
    this.error.set('');

    this.usuarioService.crearPerfilFreelancer(this.perfil).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/freelancer/dashboard']);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.message ?? 'Error al guardar el perfil');
      }
    });
  }
}