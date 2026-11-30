import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Loginservice } from '../../services/loginservice';

// Para paginas solo de invitados (crear cuenta): si ya hay sesion iniciada no tiene
// sentido registrarse otra vez, asi que se manda a la pagina principal.
export const invitadoGuard: CanActivateFn = () => {
  const auth = inject(Loginservice);
  const router = inject(Router);

  return auth.isAuthenticated() ? router.createUrlTree(['/']) : true;
};
