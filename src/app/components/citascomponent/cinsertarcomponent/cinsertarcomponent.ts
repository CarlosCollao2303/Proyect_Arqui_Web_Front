import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideCalendarDays, LucideCircleX, LucideSave } from '@lucide/angular';
import { Citas } from '../../../models/Citas';
import { Usuarios } from '../../../models/Usuarios';
import { Citasservice } from '../../../services/citasservice';
import { Usuariosservice } from '../../../services/usuariosservice';
import { Especialidadesservice } from '../../../services/especialidadesservice';
import { Loginservice } from '../../../services/loginservice';
import { fechaHoraParaApi, fechaLocal, horaDe } from '../../../utils/fechas';

@Component({
  selector: 'app-cinsertarcomponent',
  providers: [provideNativeDateAdapter()],
  imports: [MatInputModule, MatDatepickerModule, MatButtonModule, MatSelectModule, ReactiveFormsModule, RouterLink, LucideCalendarDays, LucideCircleX, LucideSave],
  templateUrl: './cinsertarcomponent.html',
  styleUrl: './cinsertarcomponent.css',
})
export class Cinsertarcomponent implements OnInit {
  formCitas: any;
  mensaje: string = '';
  listaPacientes: Usuarios[] = [];
  listaMedicos: Usuarios[] = [];
  // id del médico logueado (solo si quien registra es MÉDICO)
  idMedicoLogueado: number | null = null;
  isEditing = false;
  // Especialidad de cada médico (solo se llena para el paciente, para que sepa a quién elige)
  especialidadMedico: Record<number, string> = {};
  citaAgendada = false;
  // No se puede elegir un día que ya pasó
  readonly hoy = new Date();

  constructor(private cS: Citasservice,
    private uS: Usuariosservice,
    private eS: Especialidadesservice,
    private loginService: Loginservice,
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.formCitas = this.fb.group({
      idCita: [0],
      paciente: ['', Validators.required],
      medico: ['', Validators.required],
      fecha: [new Date(), Validators.required],
      hora: ['09:00', Validators.required],
      tiempoEspera: [0, [Validators.required, Validators.min(0)]],
      estado: ['PENDIENTE', Validators.required]
    });
  }

  ngOnInit(): void {
    if (this.esPaciente) {
      // El paciente agenda para sí mismo: no elige paciente, estado ni tiempo de espera
      this.formCitas.get('paciente').disable();
      this.formCitas.get('tiempoEspera').disable();
      this.formCitas.get('estado').disable();
      this.listarMedicosParaPaciente();
    } else {
      this.listarPacientesYMedicos();
    }
    if (this.esMedico) {
      this.formCitas.get('medico').disable();
      this.ponerMedicoLogueado();
    }

    // Si viene del asistente de síntomas (?medico=ID), el médico sugerido ya queda elegido
    const medicoSugerido = Number(this.route.snapshot.queryParamMap.get('medico'));
    if (!this.esMedico && Number.isInteger(medicoSugerido) && medicoSugerido > 0) {
      this.formCitas.patchValue({ medico: medicoSugerido });
    }

    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (Number.isInteger(id) && id > 0) {
      this.isEditing = true;
      this.cS.getCitaById(id).subscribe({
        next: (cita) => {
          this.formCitas.patchValue({
            idCita: cita.idCita,
            paciente: cita.idPaciente,
            medico: cita.idMedico,
            fecha: fechaLocal(cita.fechaHoraProgramada),
            hora: horaDe(cita.fechaHoraProgramada),
            tiempoEspera: cita.tiempoEsperaMinutos,
            estado: cita.estado,
          });
          this.cdr.detectChanges();
        },
        error: (error) => {
          this.mensaje = `Error al cargar la cita: ${error.error?.message ?? error.message}`;
          this.cdr.detectChanges();
        },
      });
    }
  }


  // Un MÉDICO registra a su nombre: el campo médico se llena solo y no se puede cambiar
  get esMedico(): boolean {
    return !this.loginService.hasAnyRole(['ADMIN']) && this.loginService.hasAnyRole(['MEDICO']);
  }

  // PACIENTE: agenda su propia teleconsulta (el back toma su id del token)
  get esPaciente(): boolean {
    return !this.loginService.hasAnyRole(['ADMIN', 'MEDICO']) && this.loginService.hasAnyRole(['PACIENTE']);
  }

  // El paciente no puede listar usuarios: los médicos activos salen de especialidades
  listarMedicosParaPaciente() {
    this.eS.getTodosLosMedicos().subscribe({
      next: (data) => {
        this.listaMedicos = data.map((m) => Object.assign(new Usuarios(), {
          idUsuario: m.idMedico,
          nombres: m.nombres,
          apellidos: m.apellidos,
        }));
        this.especialidadMedico = Object.fromEntries(data.map((m) => [m.idMedico, m.especialidad]));
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.log('Error al obtener los médicos:', err);
      },
    });
  }

  // El back ya los devuelve separados: no hace falta pedir los roles para filtrar
  listarPacientesYMedicos() {
    this.uS.getPacientes().subscribe({
      next: (data) => {
        this.listaPacientes = data;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.log('Error al obtener los pacientes:', err);
      },
    });
    this.uS.getMedicos().subscribe({
      next: (data) => {
        this.listaMedicos = data;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.log('Error al obtener los médicos:', err);
      },
    });
  }

  // Al registrar, el médico de la cita es el que inició sesión
  ponerMedicoLogueado() {
    this.uS.getPerfil().subscribe({
      next: (perfil) => {
        this.idMedicoLogueado = perfil.idUsuario;
        if (!this.isEditing) {
          this.formCitas.patchValue({ medico: perfil.idUsuario });
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.log('Error al obtener el perfil:', err);
      },
    });
  }

  insertarCita() {
    if (this.formCitas.invalid) {
      this.mensaje = 'Por favor, complete todos los campos requeridos.';
      return;
    }
    // getRawValue: incluye los campos deshabilitados (el médico cuando registra un MÉDICO;
    // paciente, espera y estado cuando agenda un PACIENTE)
    const datos = this.formCitas.getRawValue();
    const cita: Citas = {
      idCita: this.isEditing ? datos.idCita : 0,
      // Si agenda un PACIENTE, el back usa su propio id y no este
      idPaciente: this.esPaciente ? 0 : datos.paciente,
      idMedico: datos.medico,
      fechaHoraProgramada: fechaHoraParaApi(datos.fecha, datos.hora),
      tiempoEsperaMinutos: this.esPaciente ? 0 : datos.tiempoEspera,
      estado: this.esPaciente ? 'PENDIENTE' : datos.estado
    };
    const request = this.isEditing
      ? this.cS.updateCita(cita)
      : this.cS.insertCita(cita);
    request.subscribe({
      next: () => {
        if (this.isEditing) {
          this.router.navigate(['/citas/listar'], { state: { idActualizado: cita.idCita } });
          return;
        }
        this.mensaje = this.esPaciente
          ? `Tu teleconsulta quedó agendada para el ${datos.fecha.toLocaleDateString('es-PE')} a las ${datos.hora}.`
          : 'Cita registrada correctamente.';
        this.citaAgendada = true;
        this.formCitas.reset({
          medico: this.idMedicoLogueado,
          fecha: new Date(),
          hora: '09:00',
          tiempoEspera: 0,
          estado: 'PENDIENTE'
        });
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.citaAgendada = false;
        this.mensaje = `Error al ${this.isEditing ? 'actualizar' : 'registrar'} la cita: ${error.error?.message ?? error.message}`;
        this.cdr.detectChanges();
      }
    });
  }
}
