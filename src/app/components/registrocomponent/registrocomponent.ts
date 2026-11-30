import { Component, inject } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { LucideHeartPulse } from '@lucide/angular';
import { Usuariosservice } from '../../services/usuariosservice';
import { RegistroPaciente } from '../../models/RegistroPaciente';

// La confirmacion tiene que ser igual a la contrasena
const contrasenasIguales: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const contrasena = group.get('contrasena')?.value;
  const confirmacion = group.get('confirmacion')?.value;
  return contrasena && confirmacion && contrasena !== confirmacion ? { noCoinciden: true } : null;
};

@Component({
  selector: 'app-registrocomponent',
  imports: [ReactiveFormsModule, RouterLink, LucideHeartPulse],
  templateUrl: './registrocomponent.html',
  styleUrl: './registrocomponent.css',
})
export class Registrocomponent {
  private readonly fb = inject(FormBuilder);
  private readonly usuariosService = inject(Usuariosservice);
  private readonly router = inject(Router);

  // Solo se registran pacientes: no hay campo de rol, especialidad ni colegiatura
  readonly form = this.fb.nonNullable.group(
    {
      nombres: ['', [Validators.required, Validators.maxLength(80)]],
      apellidos: ['', [Validators.required, Validators.maxLength(80)]],
      dni: ['', [Validators.required, Validators.pattern(/^\d{8}$/)]],
      telefono: ['', [Validators.required, Validators.pattern(/^9\d{8}$/)]],
      correo: ['', [Validators.required, Validators.email]],
      regionUbicacion: [''],
      contrasena: ['', [Validators.required, Validators.minLength(6)]],
      confirmacion: ['', Validators.required],
    },
    { validators: contrasenasIguales }
  );

  errorMessage = '';
  submitting = false;

  // Muestra el error de un campo solo despues de que el usuario lo toco
  invalido(campo: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[campo];
    return control.touched && control.invalid;
  }

  submit(): void {
    if (this.form.invalid || this.submitting) {
      this.form.markAllAsTouched();
      return;
    }

    this.errorMessage = '';
    this.submitting = true;

    const valores = this.form.getRawValue();
    const datos: RegistroPaciente = {
      nombres: valores.nombres.trim(),
      apellidos: valores.apellidos.trim(),
      dni: valores.dni.trim(),
      telefono: valores.telefono.trim(),
      correo: valores.correo.trim(),
      regionUbicacion: valores.regionUbicacion.trim(),
      contrasenaHash: valores.contrasena,
    };

    this.usuariosService.registrarPaciente(datos).subscribe({
      next: () => {
        this.submitting = false;
        // Vuelve al login con el correo listo para ingresar
        void this.router.navigate(['/login'], {
          queryParams: { registrado: 'true', correo: datos.correo },
        });
      },
      error: (error: HttpErrorResponse) => {
        this.submitting = false;
        this.errorMessage =
          error.status === 400 && error.error?.message
            ? error.error.message
            : 'No se pudo crear la cuenta. Inténtalo nuevamente en unos minutos.';
      },
    });
  }
}
