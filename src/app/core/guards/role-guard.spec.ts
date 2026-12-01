import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, Router } from '@angular/router';
import { routes } from '../../app.routes';

// Token falso que vence en una hora: el Loginservice solo revisa el "exp" del payload
function iniciarSesion(roles: string[]): void {
  const payload = btoa(JSON.stringify({ sub: 'prueba@saludcerca.test', exp: Math.floor(Date.now() / 1000) + 3600 }));
  sessionStorage.setItem('token', `x.${payload}.y`);
  sessionStorage.setItem('username', 'prueba@saludcerca.test');
  sessionStorage.setItem('roles', JSON.stringify(roles));
}

// La primera navegacion carga las pantallas (lazy loading) y puede pasar de los 5 s por defecto
const LIMITE_MS = 30000;

describe('roleGuard', () => {
  let router: Router;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient()],
    });
    router = TestBed.inject(Router);
  });

  afterEach(() => sessionStorage.clear());

  it('paciente que inicia sesion con un returnUrl del personal va a sus citas, no a "Acceso denegado"', async () => {
    await router.navigateByUrl('/login?returnUrl=%2Fcitas');
    iniciarSesion(['PACIENTE']);

    await router.navigateByUrl('/citas');

    expect(router.url).toBe('/citas/estado');
  }, LIMITE_MS);

  it('paciente ya dentro de la app que abre una pagina del personal ve "Acceso denegado"', async () => {
    iniciarSesion(['PACIENTE']);
    await router.navigateByUrl('/citas/estado');

    await router.navigateByUrl('/citas/listar');

    expect(router.url).toBe('/acceso-denegado');
  }, LIMITE_MS);

  it('admin que inicia sesion con un returnUrl permitido entra a esa pagina', async () => {
    await router.navigateByUrl('/login?returnUrl=%2Fusuarios%2Flistar');
    iniciarSesion(['ADMIN']);

    await router.navigateByUrl('/usuarios/listar');

    expect(router.url).toBe('/usuarios/listar');
  }, LIMITE_MS);

  it('medico que inicia sesion con un returnUrl solo de ADMIN va a su lista de citas', async () => {
    await router.navigateByUrl('/login?returnUrl=%2Froles');
    iniciarSesion(['MEDICO']);

    await router.navigateByUrl('/roles');

    expect(router.url).toBe('/citas/listar');
  }, LIMITE_MS);

  it('usuario sin rol conocido termina en "Acceso denegado" sin quedarse en un bucle', async () => {
    await router.navigateByUrl('/login?returnUrl=%2Fcitas');
    iniciarSesion([]);

    await router.navigateByUrl('/citas');

    expect(router.url).toBe('/acceso-denegado');
  });
});
