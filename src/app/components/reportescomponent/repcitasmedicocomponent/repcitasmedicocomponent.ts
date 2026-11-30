import { ChangeDetectorRef, Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { DecimalPipe, isPlatformBrowser } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';
import { CitaEstado } from '../../../models/CitaEstado';
import { Citasservice } from '../../../services/citasservice';

interface CitasPorMedico {
  medico: string;
  atendidas: number;
  pendientes: number;
  canceladas: number;
  otras: number;
  total: number;
}

const COLOR_ATENDIDAS = '#2A9D8F';
const COLOR_PENDIENTES = '#E9C46A';
const COLOR_CANCELADAS = '#E76F51';
const COLOR_OTRAS = '#8D99AE';

@Component({
  selector: 'app-repcitasmedicocomponent',
  imports: [MatFormFieldModule, MatSelectModule, MatTableModule, BaseChartDirective, DecimalPipe],
  templateUrl: './repcitasmedicocomponent.html',
  styleUrl: './repcitasmedicocomponent.css',
})
export class Repcitasmedicocomponent implements OnInit {
  lista: CitasPorMedico[] = [];
  displayedColumns: string[] = [
    'medico',
    'atendidas',
    'pendientes',
    'canceladas',
    'otras',
    'total',
  ];
  cargando = true;
  mensaje = '';
  esNavegador: boolean;
  anios: number[] = [];
  anioSeleccionado = new Date().getFullYear();
  totalCitas = 0;
  porcentajeAtendidas = 0;
  public chartData: ChartData<'bar'> = { labels: [], datasets: [] };
  public chartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, position: 'bottom' },
      tooltip: {
        callbacks: {
          label: (item) => `${item.dataset.label}: ${item.parsed.y} citas`,
        },
      },
    },
    scales: {
      x: { stacked: true, title: { display: true, text: 'Médico' } },
      y: {
        stacked: true,
        beginAtZero: true,
        ticks: { precision: 0 },
        title: { display: true, text: 'Cantidad de citas' },
      },
    },
  };

  constructor(
    private citasService: Citasservice,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) platformId: Object,
  ) {
    this.esNavegador = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    this.obtenerCitas();
  }

  cambiarAnio(anio: number): void {
    if (anio === this.anioSeleccionado) return;
    this.anioSeleccionado = anio;
    this.agruparCitas();
  }

  private citas: CitaEstado[] = [];

  private obtenerCitas(): void {
    this.cargando = true;
    this.mensaje = '';
    this.citasService.getEstados().subscribe({
      next: (data) => {
        this.citas = data;
        this.anios = [
          ...new Set(
            data
              .map((cita) => this.anioDe(cita.fecha))
              .filter((anio): anio is number => anio !== null),
          ),
        ].sort((a, b) => b - a);

        if (this.anios.length > 0 && !this.anios.includes(this.anioSeleccionado)) {
          this.anioSeleccionado = this.anios[0];
        }
        this.agruparCitas();
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.lista = [];
        this.totalCitas = 0;
        this.porcentajeAtendidas = 0;
        this.cargando = false;
        this.mensaje = `Error al obtener las citas por médico: ${error.error?.message ?? error.message}`;
        this.cdr.detectChanges();
      },
    });
  }

  private agruparCitas(): void {
    const porMedico = new Map<string, CitasPorMedico>();
    this.citas.forEach((cita) => {
      if (this.anioDe(cita.fecha) !== this.anioSeleccionado) return;
      const medico = cita.medico?.trim() || 'Médico sin asignar';
      const clave = medico.toLocaleLowerCase('es');
      let fila = porMedico.get(clave);
      if (!fila) {
        fila = { medico, atendidas: 0, pendientes: 0, canceladas: 0, otras: 0, total: 0 };
        porMedico.set(clave, fila);
      }

      switch (cita.estado.trim().toLocaleUpperCase('es')) {
        case 'ATENDIDA':
          fila.atendidas++;
          break;
        case 'PENDIENTE':
          fila.pendientes++;
          break;
        case 'CANCELADA':
          fila.canceladas++;
          break;
        default:
          fila.otras++;
      }
      fila.total++;
    });

    this.lista = [...porMedico.values()].sort(
      (a, b) => b.total - a.total || a.medico.localeCompare(b.medico, 'es'),
    );
    this.totalCitas = this.lista.reduce((total, fila) => total + fila.total, 0);
    const atendidas = this.lista.reduce((total, fila) => total + fila.atendidas, 0);
    this.porcentajeAtendidas =
      this.totalCitas > 0 ? Math.round((atendidas * 1000) / this.totalCitas) / 10 : 0;
    this.chartData = {
      labels: this.lista.map((fila) => fila.medico),
      datasets: [
        this.serie('Atendidas', 'atendidas', COLOR_ATENDIDAS),
        this.serie('Pendientes', 'pendientes', COLOR_PENDIENTES),
        this.serie('Canceladas', 'canceladas', COLOR_CANCELADAS),
        this.serie('Otras', 'otras', COLOR_OTRAS),
      ],
    };
    this.cdr.detectChanges();
  }

  private serie(
    label: string,
    campo: 'atendidas' | 'pendientes' | 'canceladas' | 'otras',
    color: string,
  ) {
    return {
      label,
      data: this.lista.map((fila) => fila[campo]),
      backgroundColor: color,
      borderColor: color,
      borderRadius: 4,
      maxBarThickness: 64,
    };
  }

  private anioDe(fecha: string): number | null {
    const anio = /^(\d{4})-/.exec(fecha)?.[1];
    return anio ? Number(anio) : null;
  }
}
