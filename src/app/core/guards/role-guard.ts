import { inject } from '@angular/core';
import { CanActivateFn, Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../services/auth';

export const roleGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const authService = inject(AuthService);
  const router      = inject(Router);

  const rolesPermitidos: string[] = route.data['roles'] ?? [];
  const rolActual = authService.getRole();

  if (rolActual && rolesPermitidos.includes(rolActual)) {
    return true;
  }

  router.navigate(['/no-autorizado']);
  return false;
};