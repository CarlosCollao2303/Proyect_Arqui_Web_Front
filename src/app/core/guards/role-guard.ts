import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Loginservice } from '../../services/loginservice';

// Solo deja pasar si el usuario tiene alguno de los roles de data.roles de la ruta
export const roleGuard: CanActivateFn = (route, state) => {
  const auth = inject(Loginservice);
  const router = inject(Router);

  if (!auth.isAuthenticated()) {
    return router.createUrlTree(['/login'], {
      queryParams: { returnUrl: state.url },
    });
  }

  const allowedRoles = route.data['roles'];

  if (
    !Array.isArray(allowedRoles) ||
    !allowedRoles.every((role) => typeof role === 'string') ||
    !auth.hasAnyRole(allowedRoles)
  ) {
    // Recien inicio sesion y el returnUrl era de otro rol (por ejemplo, /citas/listar
    // para un paciente): se le lleva a su pantalla de inicio en vez de "Acceso denegado".
    // Mientras corre el guard, router.url todavia es la pagina anterior (/login?...).
    const inicio = auth.rutaInicial();
    if (router.url.startsWith('/login') && !state.url.startsWith(inicio)) {
      return router.createUrlTree([inicio]);
    }
    return router.createUrlTree(['/acceso-denegado']);
  }

  return true;
};
