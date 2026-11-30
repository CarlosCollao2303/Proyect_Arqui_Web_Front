import { ChangeDetectorRef, Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { DecimalPipe, isPlatformBrowser } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';
import { Recetas } from '../../../models/Recetas';
import { Recetasservice } from '../../../services/recetasservice';

interface MedicamentoFrecuente {
  medicamento: string;
  cantidad: number;
}

const COLOR_BARRA = '#176B87';
const MAX_MEDICAMENTOS_GRAFICO = 10;

@Component({
  selector: 'app-repmedicamentosrecetadoscomponent',
  imports: [MatFormFieldModule, MatSelectModule, MatTableModule, BaseChartDirective, DecimalPipe],
  templateUrl: './repmedicamentosrecetadoscomponent.html',
  styleUrl: './repmedicamentosrecetadoscomponent.css',
})
export class Repmedicamentosrecetadoscomponent implements OnInit {
  lista: MedicamentoFrecuente[] = [];
  displayedColumns: string[] = ['medicamento', 'cantidad', 'porcentaje'];
  cargando = true;
  mensaje = '';
  esNavegador: boolean;
  anios: number[] = [];
  anioSeleccionado = new Date().getFullYear();
  totalRecetas = 0;
  altoGrafico = 280;
  private recetas: Recetas[] = [];
  public chartData: ChartData<'bar'> = { labels: [], datasets: [] };
  public chartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y',
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: (item) => `${item.parsed.x} recetas` } },
    },
    scales: {
      x: {
        beginAtZero: true,
        ticks: { precision: 0 },
        title: { display: true, text: 'Cantidad de recetas' },
      },
      y: { title: { display: true, text: 'Medicamento' } },
    },
  };

  constructor(
    private recetasService: Recetasservice,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) platformId: Object,
  ) {
    this.esNavegador = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    this.obtenerRecetas();
  }

  cambiarAnio(anio: number): void {
    if (anio === this.anioSeleccionado) return;
    this.anioSeleccionado = anio;
    this.agruparRecetas();
  }

  porcentaje(cantidad: number): number {
    return this.totalRecetas > 0 ? Math.round((cantidad * 1000) / this.totalRecetas) / 10 : 0;
  }

  private obtenerRecetas(): void {
    this.cargando = true;
    this.mensaje = '';
    this.recetasService.getListRecetas().subscribe({
      next: (recetas: Recetas[]) => {
        this.recetas = recetas;
        this.anios = [
          ...new Set(
            recetas
              .map((receta) => this.anioDe(receta.fechaEmision))
              .filter((anio): anio is number => anio !== null),
          ),
        ].sort((a, b) => b - a);

        if (this.anios.length > 0 && !this.anios.includes(this.anioSeleccionado)) {
          this.anioSeleccionado = this.anios[0];
        }
        this.agruparRecetas();
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.lista = [];
        this.totalRecetas = 0;
        this.cargando = false;
        this.mensaje = `Error al obtener las recetas: ${error.error?.message ?? error.message}`;
        this.cdr.detectChanges();
      },
    });
  }

  private agruparRecetas(): void {
    const porMedicamento = new Map<string, MedicamentoFrecuente>();
    this.recetas.forEach((receta) => {
      if (this.anioDe(receta.fechaEmision) !== this.anioSeleccionado) return;
      const medicamento = receta.medicamento?.trim() || 'Sin especificar';
      const clave = medicamento.toLocaleLowerCase('es');
      const fila = porMedicamento.get(clave);
      if (fila) {
        fila.cantidad++;
      } else {
        porMedicamento.set(clave, { medicamento, cantidad: 1 });
      }
    });

    this.lista = [...porMedicamento.values()].sort(
      (a, b) => b.cantidad - a.cantidad || a.medicamento.localeCompare(b.medicamento, 'es'),
    );
    this.totalRecetas = this.lista.reduce((total, fila) => total + fila.cantidad, 0);
    const topMedicamentos = this.lista.slice(0, MAX_MEDICAMENTOS_GRAFICO);
    this.altoGrafico = Math.max(280, topMedicamentos.length * 38);
    this.chartData = {
      labels: topMedicamentos.map((fila) => fila.medicamento),
      datasets: [
        {
          label: 'Recetas',
          data: topMedicamentos.map((fila) => fila.cantidad),
          backgroundColor: COLOR_BARRA,
          borderColor: COLOR_BARRA,
          borderRadius: 4,
          maxBarThickness: 32,
        },
      ],
    };
    this.cdr.detectChanges();
  }

  private anioDe(fecha: Date | string): number | null {
    const fechaValida = fecha instanceof Date ? fecha : new Date(fecha);
    return Number.isNaN(fechaValida.getTime()) ? null : fechaValida.getUTCFullYear();
  }
}
