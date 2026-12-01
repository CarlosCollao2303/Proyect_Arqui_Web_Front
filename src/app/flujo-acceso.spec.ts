import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { Homecomponent } from './components/homecomponent/homecomponent';
import { Logincomponent } from './components/logincomponent/logincomponent';

// Token falso que vence en una hora: el Loginservice solo revisa el "exp" del payload
function tokenFalso(): string {
  const payload = btoa(JSON.stringify({ sub: 'prueba@saludcerca.test', exp: Math.floor(Date.now() / 1000) + 3600 }));
  return `x.${payload}.y`;
}

// La primera navegacion carga las pantallas (lazy loading) y puede pasar de los 5 s por defecto
const LIMITE_MS = 30000;

function enlace(harness: RouterTestingHarness, texto: string): HTMLAnchorElement {
  const enlaces = Array.from(harness.routeNativeElement!.querySelectorAll('a'));
  const encontrado = enlaces.find((a) => a.textContent?.includes(texto));
  if (!encontrado) throw new Error(`No hay un enlace con el texto "${texto}"`);
  return encontrado;
}

describe('Flujo de acceso: landing -> "Acceder al sistema" -> login -> pantalla de cada rol', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    });
  });

  afterEach(() => sessionStorage.clear());

  const casos: [string, string][] = [
    ['PACIENTE', '/citas/estado'],
    ['MEDICO', '/citas/listar'],
    ['ADMIN', '/citas/listar'],
  ];

  for (const [rol, pantalla] of casos) {
    it(`${rol} entra desde la landing y llega a ${pantalla}`, async () => {
      const harness = await RouterTestingHarness.create();
      const router = TestBed.inject(Router);
      await harness.navigateByUrl('/', Homecomponent);

      // El boton de la landing lleva al login limpio, sin returnUrl
      const acceder = enlace(harness, 'Acceder al sistema');
      expect(acceder.getAttribute('href')).toBe('/login');
      acceder.click();
      await harness.fixture.whenStable();
      expect(router.url).toBe('/login');

      // Inicia sesion: el back responde con el rol
      const login = harness.routeDebugElement!.componentInstance as Logincomponent;
      login.form.setValue({ correo: 'prueba@saludcerca.test', password: '123456' });
      login.submit();
      TestBed.inject(HttpTestingController)
        .expectOne((req) => req.url.endsWith('/login'))
        .flush({ token: tokenFalso(), username: 'prueba@saludcerca.test', roles: [rol] });
      await harness.fixture.whenStable();

      expect(router.url).toBe(pantalla);
    }, LIMITE_MS);
  }

  it('paciente con sesion: la landing lo manda a sus citas y a su historia clinica', async () => {
    sessionStorage.setItem('token', tokenFalso());
    sessionStorage.setItem('roles', JSON.stringify(['PACIENTE']));
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/', Homecomponent);

    expect(enlace(harness, 'Acceder al sistema').getAttribute('href')).toBe('/citas/estado');
    expect(enlace(harness, 'Ver citas').getAttribute('href')).toBe('/citas/estado');
    expect(enlace(harness, 'Ver historias clínicas').getAttribute('href')).toBe('/historiasclinicas/mi-historial');
  }, LIMITE_MS);
});
