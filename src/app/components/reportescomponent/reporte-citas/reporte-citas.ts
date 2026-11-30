import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { Citas } from '../../../models/Citas';
import { Usuarios } from '../../../models/Usuarios';
import { Citasservice } from '../../../services/citasservice';
import { Usuariosservice } from '../../../services/usuariosservice';
import { Menucomponent } from '../../menucomponent/menucomponent';

interface ResumenEstado {
  estado: string;
  cantidad: number;
}

@Component({
  selector: 'app-reporte-citas',
  imports: [DatePipe, FormsModule, Menucomponent],
  templateUrl: './reporte-citas.html',
  styleUrl: './reporte-citas.css',
})
export class ReporteCitasComponent implements OnInit {
  citas: Citas[] = [];
  citasFiltradas: Citas[] = [];
  usuarios: Usuarios[] = [];
  resumenEstados: ResumenEstado[] = [];
  resumenMedicos: ResumenEstado[] = [];
  fechaDesde = '';
  fechaHasta = '';
  cargaFinalizada = false;
  errorCarga = '';
  promedioEspera = 0;

  constructor(
    private citasService: Citasservice,
    private usuariosService: Usuariosservice,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    forkJoin({
      citas: this.citasService.getListCitas(),
      usuarios: this.usuariosService.getListUsuarios(),
    }).subscribe({
      next: ({ citas, usuarios }) => {
        this.citas = citas;
        this.usuarios = usuarios;
        this.aplicarFiltros();
        this.cargaFinalizada = true;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.errorCarga = 'No se pudieron cargar los datos del reporte.';
        this.cargaFinalizada = true;
        console.error(error);
        this.cdr.detectChanges();
      },
    });
  }

  aplicarFiltros(): void {
    const desde = this.fechaDesde ? new Date(`${this.fechaDesde}T00:00:00`) : null;
    const hasta = this.fechaHasta ? new Date(`${this.fechaHasta}T23:59:59`) : null;

    this.citasFiltradas = this.citas.filter((cita) => {
      const fecha = new Date(cita.fechaHoraProgramada);
      return (!desde || fecha >= desde) && (!hasta || fecha <= hasta);
    });

    this.resumenEstados = this.agrupar(
      this.citasFiltradas,
      (cita) => cita.estado || 'Sin estado',
    );
    this.resumenMedicos = this.agrupar(
      this.citasFiltradas,
      (cita) => this.nombreUsuario(cita.idMedico) || `Médico ${cita.idMedico}`,
    );

    this.promedioEspera = this.citasFiltradas.length
      ? Math.round(
          this.citasFiltradas.reduce(
            (total, cita) => total + (cita.tiempoEsperaMinutos || 0),
            0,
          ) / this.citasFiltradas.length,
        )
      : 0;
  }

  limpiarFiltros(): void {
    this.fechaDesde = '';
    this.fechaHasta = '';
    this.aplicarFiltros();
  }

  nombreUsuario(idUsuario: number): string {
    const usuario = this.usuarios.find((item) => item.idUsuario === idUsuario);
    return usuario ? `${usuario.nombres} ${usuario.apellidos}` : '';
  }

  private agrupar<T>(items: T[], obtenerClave: (item: T) => string): ResumenEstado[] {
    const cantidades = new Map<string, number>();
    items.forEach((item) => {
      const clave = obtenerClave(item);
      cantidades.set(clave, (cantidades.get(clave) || 0) + 1);
    });
    return Array.from(cantidades, ([estado, cantidad]) => ({ estado, cantidad }))
      .sort((a, b) => b.cantidad - a.cantidad);
  }
}
