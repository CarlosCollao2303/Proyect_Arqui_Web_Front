import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  LucideArrowRight,
  LucideBell,
  LucideCalendarDays,
  LucideCircleCheck,
  LucideCirclePlay,
  LucideClipboardList,
  LucideClock3,
  LucideFileText,
  LucideHeartPulse,
  LucideMapPin,
  LucideMenu,
  LucidePill,
  LucideShieldCheck,
  LucideStethoscope,
  LucideUserRound,
  LucideVideo,
  LucideX,
} from '@lucide/angular';
import { Loginservice } from '../../services/loginservice';

@Component({
  selector: 'app-homecomponent',
  imports: [
    RouterLink,
    LucideArrowRight,
    LucideBell,
    LucideCalendarDays,
    LucideCircleCheck,
    LucideCirclePlay,
    LucideClipboardList,
    LucideClock3,
    LucideFileText,
    LucideHeartPulse,
    LucideMapPin,
    LucideMenu,
    LucidePill,
    LucideShieldCheck,
    LucideStethoscope,
    LucideUserRound,
    LucideVideo,
    LucideX,
  ],
  templateUrl: './homecomponent.html',
})
export class Homecomponent {
  private readonly auth = inject(Loginservice);
  menuAbierto = false;

  // Sin sesion, los accesos de la landing van al login SIN returnUrl: asi, entre quien
  // entre (paciente, medico o admin), el login lo lleva a su propia pantalla.
  // Con sesion, va directo a la pantalla de su rol.
  get rutaAcceso(): string {
    return this.auth.isAuthenticated() ? this.auth.rutaInicial() : '/login';
  }

  // Tarjetas de servicios: el personal va a la lista y el paciente a su version
  // (sus citas o su historia clinica, donde estan sus examenes y recetas).
  destino(paraPersonal: string, paraPaciente: string): string {
    if (!this.auth.isAuthenticated()) {
      return '/login';
    }
    return this.auth.hasAnyRole(['ADMIN', 'MEDICO']) ? paraPersonal : paraPaciente;
  }

  alternarMenu(): void {
    this.menuAbierto = !this.menuAbierto;
  }

  cerrarMenu(): void {
    this.menuAbierto = false;
  }
}
