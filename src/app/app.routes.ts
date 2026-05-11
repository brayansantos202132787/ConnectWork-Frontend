import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';
import { roleGuard } from './core/guards/role-guard';
import { perfilGuard } from './core/guards/perfil-guard';

export const routes: Routes = [

  // Ruta raíz — redirige según rol
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  // Auth — públicas       
  {
    path: 'login',
    loadComponent: () => import('./modules/auth/pages/login/login')
      .then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./modules/auth/pages/register/register')
      .then(m => m.RegisterComponent)
  },

  // No autorizado
  {
    path: 'no-autorizado',
    loadComponent: () => import('./shared/components/error-message/error-message')
      .then(m => m.ErrorMessageComponent)
  },

  // ===== ADMIN =====
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMINISTRADOR'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./modules/admin/pages/dashboard/dashboard')
          .then(m => m.DashboardComponent)
      },
      {
        path: 'usuarios',
        loadComponent: () => import('./modules/admin/pages/usuarios/usuarios')
          .then(m => m.UsuariosComponent)
      },
      {
        path: 'categorias',
        loadComponent: () => import('./modules/admin/pages/categorias/categorias')
          .then(m => m.CategoriasComponent)
      },
      {
        path: 'habilidades',
        loadComponent: () => import('./modules/admin/pages/habilidades/habilidades')
          .then(m => m.HabilidadesComponent)
      },
      {
        path: 'solicitudes',
        loadComponent: () => import('./modules/admin/pages/solicitudes/solicitudes')
          .then(m => m.SolicitudesComponent)
      },
      {
        path: 'comision',
        loadComponent: () => import('./modules/admin/pages/comision/comision')
          .then(m => m.ComisionComponent)
      },
      {
        path: 'reportes',
        loadComponent: () => import('./modules/admin/pages/reportes/reportes')
          .then(m => m.ReportesComponent)
      },
      {
        path: 'saldo-global',
        loadComponent: () => import('./modules/admin/pages/saldo-global/saldo-global')
          .then(m => m.SaldoGlobalComponent)
      }
    ]
  },

  // ===== CLIENTE =====
  {
    path: 'cliente',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['CLIENTE'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'perfil-inicial',
        loadComponent: () => import('./modules/cliente/pages/perfil-inicial/perfil-inicial')
          .then(m => m.PerfilInicialComponent)
      },
      {
        path: 'dashboard',
        canActivate: [perfilGuard],
        loadComponent: () => import('./modules/cliente/pages/dashboard/dashboard')
          .then(m => m.DashboardComponent)
      },
      {
        path: 'proyectos',
        canActivate: [perfilGuard],
        loadComponent: () => import('./modules/cliente/pages/proyectos/proyectos')
          .then(m => m.ProyectosComponent)
      },
      {
        path: 'proyectos/nuevo',
        canActivate: [perfilGuard],
        loadComponent: () => import('./modules/cliente/pages/proyecto-form/proyecto-form')
          .then(m => m.ProyectoFormComponent)

      },
      {
        path: 'proyectos/:id',
        canActivate: [perfilGuard],
        loadComponent: () => import('./modules/cliente/pages/proyecto-detalle/proyecto-detalle')
          .then(m => m.ProyectoDetalle)
      },
      {
        path: 'proyectos/:id/editar',
        canActivate: [perfilGuard],
        loadComponent: () => import('./modules/cliente/pages/proyecto-form/proyecto-form')
          .then(m => m.ProyectoFormComponent)
      },
      {
        path: 'propuestas/:idProyecto',
        canActivate: [perfilGuard],
        loadComponent: () => import('./modules/cliente/pages/propuestas/propuestas')
          .then(m => m.PropuestasComponent)
      },
      {
        path: 'entregas/:idContrato',
        canActivate: [perfilGuard],
        loadComponent: () => import('./modules/cliente/pages/entregas/entregas')
          .then(m => m.EntregasComponent)
      },
      {
        path: 'saldo',
        canActivate: [perfilGuard],
        loadComponent: () => import('./modules/cliente/pages/saldo/saldo')
          .then(m => m.SaldoComponent)
      },
      {
        path: 'reportes',
        canActivate: [perfilGuard],
        loadComponent: () => import('./modules/cliente/pages/reportes/reportes')
          .then(m => m.ReportesComponent)
      }
    ]
  },

  // ===== FREELANCER =====
  {
    path: 'freelancer',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['FREELANCER'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'perfil-inicial',
        loadComponent: () => import('./modules/freelancer/pages/perfil-inicial/perfil-inicial')
          .then(m => m.PerfilInicialComponent)
      },
      {
        path: 'dashboard',
        canActivate: [perfilGuard],
        loadComponent: () => import('./modules/freelancer/pages/dashboard/dashboard')
          .then(m => m.DashboardComponent)
      },
      {
        path: 'explorar',
        canActivate: [perfilGuard],
        loadComponent: () => import('./modules/freelancer/pages/explorar-proyectos/explorar-proyectos')
          .then(m => m.ExplorarProyectosComponent)
      },
      {
        path: 'explorar/:id',
        canActivate: [perfilGuard],
        loadComponent: () => import('./modules/freelancer/pages/proyecto-detalle/proyecto-detalle')
          .then(m => m.ProyectoDetalleComponent)
      },
      {
        path: 'propuestas',
        canActivate: [perfilGuard],
        loadComponent: () => import('./modules/freelancer/pages/mis-propuestas/mis-propuestas')
          .then(m => m.MisPropuestasComponent)
      },
      {
        path: 'contratos',
        canActivate: [perfilGuard],
        loadComponent: () => import('./modules/freelancer/pages/contratos/contratos')
          .then(m => m.ContratosComponent)
      },
      {
        path: 'contratos/:id',
        canActivate: [perfilGuard],
        loadComponent: () => import('./modules/freelancer/pages/contrato-detalle/contrato-detalle')
          .then(m => m.ContratoDetalleComponent)
      },
      {
        path: 'reportes',
        canActivate: [perfilGuard],
        loadComponent: () => import('./modules/freelancer/pages/reportes/reportes')
          .then(m => m.ReportesComponent

          )
      }
    ]
  },

  // Cualquier ruta no encontrada
  { path: '**', redirectTo: 'login' }
];