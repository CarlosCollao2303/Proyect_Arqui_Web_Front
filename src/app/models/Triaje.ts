import { MedicoPorEspecialidad } from './MedicoPorEspecialidad';

// Lo que el usuario le cuenta al asistente de síntomas (POST /api/triaje/Analizar)
export class TriajeRequest {
    sintomas: string = '';
    duracion: string | null = null;
    edad: number | null = null;
}

// Respuesta del asistente: especialidad sugerida, urgencia y médicos para agendar.
// idEspecialidad y especialidad vienen en null cuando es una EMERGENCIA.
export class TriajeResultado {
    idTriaje: number = 0;
    idEspecialidad: number | null = null;
    especialidad: string | null = null;
    urgencia: string = '';
    motivo: string = '';
    recomendaciones: string[] = [];
    aviso: string = '';
    // IA: lo decidió el modelo / ALARMA: se detectó un signo de alarma en el texto
    origen: string = '';
    medicos: MedicoPorEspecialidad[] = [];
    fechaRegistro: string = '';
    // true cuando la pregunta no era sobre síntomas: solo viene el mensaje en "motivo"
    fueraDeTema: boolean = false;
}

// Una consulta anterior (GET /api/triaje/mis-consultas)
export class TriajeHistorial {
    idTriaje: number = 0;
    usuario: string = '';
    sintomas: string = '';
    especialidad: string | null = null;
    urgencia: string = '';
    motivo: string = '';
    origen: string = '';
    fechaRegistro: string = '';
}
