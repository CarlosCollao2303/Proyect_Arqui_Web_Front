import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { forkJoin } from 'rxjs';
import { Diagnosticos } from '../../../models/Diagnosticos';
import { Examenes } from '../../../models/Examenes';
import { Recetas } from '../../../models/Recetas';
import { Tratamientos } from '../../../models/Tratamientos';
import { Diagnosticosservice } from '../../../services/diagnosticosservice';
import { Examenesservice } from '../../../services/examenesservice';
import { Recetasservice } from '../../../services/recetasservice';
import { Tratamientosservice } from '../../../services/tratamientosservice';
import { Menucomponent } from '../../menucomponent/menucomponent';

interface Conteo {
  nombre: string;
  cantidad: number;
}

@Component({
  selector: 'app-reporte-clinico',
  imports: [Menucomponent],
  templateUrl: './reporte-clinico.html',
  styleUrl: './reporte-clinico.css',
})
export class ReporteClinicoComponent implements OnInit {
  diagnosticos: Diagnosticos[] = [];
  examenes: Examenes[] = [];
  tratamientos: Tratamientos[] = [];
  recetas: Recetas[] = [];
  diagnosticosFrecuentes: Conteo[] = [];
  tiposExamen: Conteo[] = [];
  estadosTratamiento: Conteo[] = [];
  medicamentosFrecuentes: Conteo[] = [];
  tiempoPromedioResultados = 0;
  cargaFinalizada = false;
  errorCarga = '';

  constructor(
    private diagnosticosService: Diagnosticosservice,
    private examenesService: Examenesservice,
    private tratamientosService: Tratamientosservice,
    private recetasService: Recetasservice,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    forkJoin({
      diagnosticos: this.diagnosticosService.getListDiagnosticos(),
      examenes: this.examenesService.getListExamenes(),
      tratamientos: this.tratamientosService.getListTratamientos(),
      recetas: this.recetasService.getListRecetas(),
    }).subscribe({
      next: ({ diagnosticos, examenes, tratamientos, recetas }) => {
        this.diagnosticos = diagnosticos;
        this.examenes = examenes;
        this.tratamientos = tratamientos;
        this.recetas = recetas;
        this.calcularIndicadores();
        this.cargaFinalizada = true;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.errorCarga = 'No se pudieron cargar los datos del reporte clínico.';
        this.cargaFinalizada = true;
        console.error(error);
        this.cdr.detectChanges();
      },
    });
  }

  private calcularIndicadores(): void {
    this.diagnosticosFrecuentes = this.contar(
      this.diagnosticos,
      (item) => item.codigoCie10 || 'Sin código',
    );
    this.tiposExamen = this.contar(
      this.examenes,
      (item) => item.tipoExamen || 'Sin tipo',
    );
    this.estadosTratamiento = this.contar(
      this.tratamientos,
      (item) => item.estado || 'Sin estado',
    );
    this.medicamentosFrecuentes = this.contar(
      this.recetas,
      (item) => item.medicamento || 'Sin medicamento',
    );

    const diferencias = this.examenes
      .map((examen) => {
        const solicitud = new Date(examen.fechaSolicitud).getTime();
        const resultado = new Date(examen.fechaResultado).getTime();
        return Number.isFinite(solicitud) && Number.isFinite(resultado)
          ? Math.round((resultado - solicitud) / 86400000)
          : -1;
      })
      .filter((dias) => dias >= 0);

    this.tiempoPromedioResultados = diferencias.length
      ? Math.round(diferencias.reduce((total, dias) => total + dias, 0) / diferencias.length)
      : 0;
  }

  private contar<T>(items: T[], obtenerNombre: (item: T) => string): Conteo[] {
    const cantidades = new Map<string, number>();
    items.forEach((item) => {
      const nombre = obtenerNombre(item);
      cantidades.set(nombre, (cantidades.get(nombre) || 0) + 1);
    });
    return Array.from(cantidades, ([nombre, cantidad]) => ({ nombre, cantidad }))
      .sort((a, b) => b.cantidad - a.cantidad);
  }
}
