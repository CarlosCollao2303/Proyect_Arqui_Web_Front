// Datos que envia el formulario publico de "Crear cuenta".
// No lleva idRol: el backend siempre registra estas cuentas como PACIENTE.
export class RegistroPaciente {
    nombres: string = '';
    apellidos: string = '';
    dni: string = '';
    telefono: string = '';
    correo: string = '';
    contrasenaHash: string = '';
    regionUbicacion: string = '';
}
