import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCardModule } from '@angular/material/card';
import {
  LucideCalendarPlus, LucideHistory, LucideInfo, LucideSendHorizontal, LucideSiren,
  LucideSparkles, LucideStethoscope,
} from '@lucide/angular';
import { TriajeHistorial, TriajeRequest, TriajeResultado } from '../../../models/Triaje';
import { Triajeservice } from '../../../services/triajeservice';
import { Loginservice } from '../../../services/loginservice';

// Un mensaje de la conversación: lo que escribió el usuario o lo que respondió el asistente
interface MensajeChat {
  autor: 'usuario' | 'asistente';
  texto?: string;
  resultado?: TriajeResultado;
  // true si el texto es un error (se muestra en rojo)
  error?: boolean;
}

@Component({
  selector: 'app-casistentecomponent',
  imports: [
    ReactiveFormsModule, RouterLink, DatePipe, MatButtonModule, MatInputModule, MatSelectModule, MatCardModule,
    LucideCalendarPlus, LucideHistory, LucideInfo, LucideSendHorizontal, LucideSiren, LucideSparkles, LucideStethoscope,
  ],
  templateUrl: './casistentecomponent.html',
  styleUrl: './casistentecomponent.css',
})
export class Casistentecomponent implements OnInit {
  formAsistente: FormGroup;
  mensajes: MensajeChat[] = [];
  historial: TriajeHistorial[] = [];
  cargando = false;
  mensajeError = '';

  readonly duraciones = ['Hoy', 'De 1 a 3 días', 'Una semana', 'Más de una semana', 'Más de un mes'];

  // Ejemplos para que el usuario vea cómo describir sus síntomas
  readonly ejemplos = [
    'Tengo manchas rojas en el brazo que me pican mucho',
    'Me duele la garganta, tengo tos y un poco de fiebre',
    'Siento palpitaciones cuando subo escaleras',
  ];

  constructor(private tS: Triajeservice,
    private loginService: Loginservice,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {
    this.formAsistente = this.fb.group({
      sintomas: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(1000)]],
      duracion: [null],
      edad: [null, [Validators.min(0), Validators.max(120)]],
    });
  }

  ngOnInit(): void {
    this.obtenerHistorial();
  }

  // Solo el ADMIN registra citas eligiendo al médico (un MÉDICO registra a su nombre)
  get esAdmin(): boolean {
    return this.loginService.hasAnyRole(['ADMIN']);
  }

  get esPaciente(): boolean {
    return !this.loginService.hasAnyRole(['ADMIN', 'MEDICO']) && this.loginService.hasAnyRole(['PACIENTE']);
  }

  usarEjemplo(ejemplo: string): void {
    this.formAsistente.patchValue({ sintomas: ejemplo });
  }

  analizar(): void {
    if (this.cargando) return;
    if (this.formAsistente.invalid) {
      this.formAsistente.markAllAsTouched();
      this.mensajeError = 'Describe tus síntomas en al menos 10 caracteres.';
      return;
    }

    const valores = this.formAsistente.value;
    const pedido: TriajeRequest = {
      sintomas: valores.sintomas.trim(),
      duracion: valores.duracion,
      edad: valores.edad === '' || valores.edad === null ? null : Number(valores.edad),
    };

    this.mensajeError = '';
    this.cargando = true;
    this.mensajes.push({ autor: 'usuario', texto: pedido.sintomas });

    this.tS.analizar(pedido).subscribe({
      next: (resultado) => {
        if (resultado.fueraDeTema) {
          // Pregunta que no es de salud: el asistente solo responde que no puede ayudar con eso
          this.mensajes.push({ autor: 'asistente', texto: resultado.motivo });
          this.cargando = false;
          this.formAsistente.patchValue({ sintomas: '' });
          this.cdr.detectChanges();
          return;
        }
        this.mensajes.push({ autor: 'asistente', resultado });
        this.cargando = false;
        this.formAsistente.reset({ sintomas: '', duracion: null, edad: pedido.edad });
        this.obtenerHistorial();
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.cargando = false;
        this.mensajes.push({
          autor: 'asistente',
          texto: `No pude analizar tus síntomas: ${error.error?.message ?? error.message}`,
          error: true,
        });
        this.cdr.detectChanges();
      },
    });
  }

  obtenerHistorial(): void {
    this.tS.getMisConsultas().subscribe({
      next: (data) => {
        this.historial = data;
        this.cdr.detectChanges();
      },
      error: (err) => console.log('Error al obtener el historial del asistente:', err),
    });
  }

  // Texto y estilo de cada nivel de urgencia
  textoUrgencia(urgencia: string): string {
    switch (urgencia) {
      case 'BAJA': return 'Urgencia baja: puedes esperar una cita programada';
      case 'MEDIA': return 'Urgencia media: agenda una cita en los próximos días';
      case 'ALTA': return 'Urgencia alta: atiéndete dentro de las próximas 24 horas';
      case 'EMERGENCIA': return 'Emergencia: acude de inmediato a un servicio de emergencias';
      default: return urgencia;
    }
  }

  claseUrgencia(urgencia: string): string {
    return `urgencia-${(urgencia || '').toLowerCase()}`;
  }
}
