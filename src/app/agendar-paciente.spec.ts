import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { By } from '@angular/platform-browser';
import { routes } from './app.routes';
import { Cinsertarcomponent } from './components/citascomponent/cinsertarcomponent/cinsertarcomponent';

// Token falso que vence en una hora: el Loginservice solo revisa el "exp" del payload
function iniciarSesion(roles: string[]): void {
  const payload = btoa(JSON.stringify({ sub: 'jperez@saludcerca.test', exp: Math.floor(Date.now() / 1000) + 3600 }));
  sessionStorage.setItem('token', `x.${payload}.y`);
  sessionStorage.setItem('roles', JSON.stringify(roles));
}

// El formulario se muestra dentro del contenedor de Citas (menu + router-outlet)
async function abrirFormulario(harness: RouterTestingHarness, url: string): Promise<Cinsertarcomponent> {
  await harness.navigateByUrl(url);
  const debug = harness.fixture.debugElement.query(By.directive(Cinsertarcomponent));
  if (!debug) throw new Error(`No se mostro el formulario de citas en ${url}`);
  return debug.componentInstance as Cinsertarcomponent;
}

// La primera navegacion carga las pantallas (lazy loading) y puede pasar de los 5 s por defecto
const LIMITE_MS = 30000;

describe('El paciente agenda su propia teleconsulta', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => sessionStorage.clear());

  it('entra a /citas/insertar, elige médico, fecha y hora, y se envía la cita sin pedir datos del personal', async () => {
    iniciarSesion(['PACIENTE']);
    const harness = await RouterTestingHarness.create();
    const form = await abrirFormulario(harness, '/citas/insertar?medico=2');
    expect(TestBed.inject(Router).url).toBe('/citas/insertar?medico=2');

    // Los médicos salen de /especialidades/medicos (el paciente no puede listar usuarios)
    http.expectOne((req) => req.url.endsWith('/api/especialidades/medicos'))
      .flush([{ idMedico: 2, nombres: 'Carlos', apellidos: 'Mendoza', especialidad: 'Medicina General' }]);
    http.expectNone((req) => req.url.includes('/api/usuarios/'));
    harness.detectChanges();

    // No ve los campos del personal
    const texto = harness.fixture.debugElement.query(By.directive(Cinsertarcomponent)).nativeElement.textContent ?? '';
    expect(texto).toContain('Agendar teleconsulta');
    expect(texto).not.toContain('Tiempo de espera');
    expect(texto).not.toContain('Estado');

    // El médico sugerido por el asistente ya viene elegido
    expect(form.formCitas.getRawValue().medico).toBe(2);
    form.formCitas.patchValue({ fecha: new Date(2026, 11, 10), hora: '10:30' });
    expect(form.formCitas.valid).toBe(true);
    form.insertarCita();

    const registro = http.expectOne((req) => req.url.endsWith('/api/citas/Registrar'));
    expect(registro.request.body).toEqual({
      idCita: 0,
      idPaciente: 0,
      idMedico: 2,
      fechaHoraProgramada: '2026-12-10T10:30:00',
      tiempoEsperaMinutos: 0,
      estado: 'PENDIENTE',
    });
    registro.flush({});
    harness.detectChanges();

    expect(form.mensaje).toContain('a las 10:30');
    expect(harness.fixture.debugElement.query(By.directive(Cinsertarcomponent)).nativeElement.textContent).toContain('Ver mis citas');
  }, LIMITE_MS);

  it('si el back rechaza la hora (fuera de horario o cruce), el paciente ve el motivo', async () => {
    iniciarSesion(['PACIENTE']);
    const harness = await RouterTestingHarness.create();
    const form = await abrirFormulario(harness, '/citas/insertar');
    http.expectOne((req) => req.url.endsWith('/api/especialidades/medicos')).flush([]);

    form.formCitas.patchValue({ medico: 2, fecha: new Date(2026, 11, 10), hora: '07:00' });
    form.insertarCita();
    http.expectOne((req) => req.url.endsWith('/api/citas/Registrar')).flush(
      { message: 'Las teleconsultas se atienden de 08:00 a 18:00: elige una hora entre las 08:00 y las 17:30' },
      { status: 400, statusText: 'Bad Request' });

    expect(form.mensaje).toContain('Las teleconsultas se atienden de 08:00 a 18:00');
    expect(form.citaAgendada).toBe(false);
  }, LIMITE_MS);

  it('el paciente sigue sin poder editar citas (eso es del personal)', async () => {
    iniciarSesion(['PACIENTE']);
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/citas/estado');

    await harness.navigateByUrl('/citas/actualizar/1');

    expect(TestBed.inject(Router).url).toBe('/acceso-denegado');
  }, LIMITE_MS);
});
