import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth';
import { UsuarioService } from '../services/usuario';
import { from, map, catchError, of } from 'rxjs';

export const perfilGuard: CanActivateFn = () => {
  const authService   = inject(AuthService);
  const usuarioService = inject(UsuarioService);
  const router        = inject(Router);
  const role          = authService.getRole();

  if (role === 'ADMINISTRADOR') return of(true);

  if (role === 'CLIENTE') {
    return usuarioService.getPerfilCliente().pipe(
      map(response => {
        if (response.data) return true;
        router.navigate(['/cliente/perfil-inicial']);
        return false;
      }),
      catchError(() => {
        router.navigate(['/cliente/perfil-inicial']);
        return of(false);
      })
    );
  }

  if (role === 'FREELANCER') {
    return usuarioService.getPerfilFreelancer().pipe(
      map(response => {
        if (response.data) return true;
        router.navigate(['/freelancer/perfil-inicial']);
        return false;
      }),
      catchError(() => {
        router.navigate(['/freelancer/perfil-inicial']);
        return of(false);
      })
    );
  }

  router.navigate(['/login']);
  return of(false);
};