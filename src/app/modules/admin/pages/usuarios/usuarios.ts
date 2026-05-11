import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UsuarioService } from '../../../../core/services/usuario';
import { Usuario } from '../../../../core/models/usuario';
import { LoadingComponent } from '../../../../shared/components/loading/loading';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule, LoadingComponent, ConfirmDialogComponent],
  template: `
    <div class="page-header">
      <h1 class="page-title">👥 Gestión de Usuarios</h1>
    </div>

    <!-- Filtro por tipo -->
    <div class="filtros">
      @for (tipo of tipos; track tipo.value) {
        <button
          class="filtro-btn"
          [class.active]="filtroActivo() === tipo.value"
          (click)="filtrar(tipo.value)">
          {{ tipo.label }}
        </button>
      }
    </div>

    @if (loading()) {
      <app-loading mensaje="Cargando usuarios..." />
    } @else {
      <div class="card">
        <table class="tabla">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Usuario</th>
              <th>Correo</th>
              <th>Tipo</th>
              <th>Estado</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            @for (u of usuariosFiltrados(); track u.idUsuario) {
              <tr>
                <td>{{ u.idUsuario }}</td>
                <td>{{ u.nombreCompleto }}</td>
                <td>{{ u.nombreUsuario }}</td>
                <td>{{ u.correo }}</td>
                <td>
                  <span class="badge"
                    [class.badge-blue]="u.tipoUsuario === 'CLIENTE'"
                    [class.badge-green]="u.tipoUsuario === 'FREELANCER'">
                    {{ u.tipoUsuario }}
                  </span>
                </td>
                <td>
                  <span class="badge"
                    [class.badge-green]="u.estadoCuenta"
                    [class.badge-red]="!u.estadoCuenta">
                    {{ u.estadoCuenta ? 'Activo' : 'Inactivo' }}
                  </span>
                </td>
                <td>
                  <button
                    class="btn-toggle"
                    [class.btn-danger]="u.estadoCuenta"
                    [class.btn-success]="!u.estadoCuenta"
                    (click)="confirmarToggle(u)">
                    {{ u.estadoCuenta ? 'Desactivar' : 'Activar' }}
                  </button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }

    <app-confirm-dialog
      [visible]="showDialog()"
      titulo="Cambiar estado del usuario"
      [mensaje]="mensajeDialog()"
      (confirmar)="toggleEstado()"
      (cancelar)="showDialog.set(false)" />
  `,
  styles: [`
    .filtros {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 1.25rem;
    }
    .filtro-btn {
      padding: 0.5rem 1.25rem;
      border: 1px solid #d1d5db;
      border-radius: 20px;
      background: white;
      cursor: pointer;
      font-size: 0.85rem;
      color: #374151;
      transition: all 0.2s;
    }
    .filtro-btn.active {
      background: #6366f1;
      color: white;
      border-color: #6366f1;
    }
    .btn-toggle {
      padding: 0.35rem 0.9rem;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.8rem;
      font-weight: 600;
    }
    .btn-danger  { background: #fee2e2; color: #dc2626; }
    .btn-success { background: #d1fae5; color: #059669; }
  `]
})
export class UsuariosComponent implements OnInit {
  private usuarioService = inject(UsuarioService);

  usuarios         = signal<Usuario[]>([]);
  usuariosFiltrados = signal<Usuario[]>([]);
  loading          = signal(true);
  showDialog       = signal(false);
  usuarioSeleccionado = signal<Usuario | null>(null);
  filtroActivo     = signal('TODOS');
  mensajeDialog    = signal('');

  tipos = [
    { label: 'Todos',       value: 'TODOS' },
    { label: 'Clientes',    value: 'CLIENTE' },
    { label: 'Freelancers', value: 'FREELANCER' }
  ];

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.loading.set(true);
    this.usuarioService.getTodos().subscribe({
      next: r => {
        this.usuarios.set(r.data ?? []);
        this.filtrar(this.filtroActivo());
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  filtrar(tipo: string): void {
    this.filtroActivo.set(tipo);
    if (tipo === 'TODOS') {
      this.usuariosFiltrados.set(this.usuarios());
    } else {
      this.usuariosFiltrados.set(
        this.usuarios().filter(u => u.tipoUsuario === tipo)
      );
    }
  }

  confirmarToggle(u: Usuario): void {
    this.usuarioSeleccionado.set(u);
    this.mensajeDialog.set(
      `¿Deseas ${u.estadoCuenta ? 'desactivar' : 'activar'} a ${u.nombreCompleto}?`
    );
    this.showDialog.set(true);
  }

  toggleEstado(): void {
    const u = this.usuarioSeleccionado();
    if (!u) return;
    this.showDialog.set(false);
    this.usuarioService.toggleEstado(u.idUsuario, !u.estadoCuenta).subscribe({
      next: () => this.cargar()
    });
  }
}