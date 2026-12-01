import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { LucideCircleCheck, LucideCircleX, LucideClock3, LucidePencil, LucideTrash, LucideVideo } from '@lucide/angular';
import { Citas } from '../../../models/Citas';
import { Usuarios } from '../../../models/Usuarios';
import { Citasservice } from '../../../services/citasservice';
import { Usuariosservice } from '../../../services/usuariosservice';
import { Loginservice } from '../../../services/loginservice';
import { idActualizadoDeLaNavegacion, ordenarListado } from '../../../utils/listados';
import { fechaHoraTexto } from '../../../utils/fechas';

@Component({
  selector: 'app-clistarcomponent',
  imports: [MatTableModule, MatPaginatorModule, MatButtonModule, RouterLink, LucideCircleCheck, LucideCircleX, LucideClock3, LucidePencil, LucideTrash, LucideVideo],
  templateUrl: './clistarcomponent.html',
  styleUrl: './clistarcomponent.css',
})
export class Clistarcomponent implements OnInit {
  displayedColumns: string[] = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'videollamada', 'actualizar', 'eliminar'];
  dataSource = new MatTableDataSource<Citas>([]);
  @ViewChild(MatPaginator) set paginator(paginator: MatPaginator | undefined) {
    if (paginator) this.dataSource.paginator = paginator;
  }
  listaUsuarios: Usuarios[] = [];
  // Registro recién actualizado: se muestra primero y resaltado para no perderlo.
  idActualizado = idActualizadoDeLaNavegacion();

  constructor(private cS: Citasservice,
    private uS: Usuariosservice,
    private cdr: ChangeDetectorRef,
    private loginService: Loginservice
  ) { }

  // Solo el ADMIN puede eliminar registros: a los demás roles ni se les muestra el botón
  get esAdmin(): boolean {
    return this.loginService.hasAnyRole(['ADMIN']);
  }

  ngOnInit(): void {
    if (!this.esAdmin) {
      this.displayedColumns = this.displayedColumns.filter((columna) => columna !== 'eliminar');
    }
    this.listarCitas();
    this.listarUsuarios();
  }

  listarCitas() {
    this.cS.getListCitas().subscribe({
      next: (data) => {
        this.dataSource.data = ordenarListado(data, (c) => c.idCita, this.idActualizado);
        this.dataSource.paginator?.firstPage();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.log('Error al obtener las citas:', err);
      },
    });
  }

  listarUsuarios() {
    this.uS.getListUsuarios().subscribe({
      next: (data) => {
        this.listaUsuarios = data;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.log('Error al obtener los usuarios:', err);
      },
    });
  }

  // "01/12/2026 15:30"
  fechaHora(valor: string): string {
    return fechaHoraTexto(valor);
  }

  nombreUsuario(idUsuario: number): string {
    const usuario = this.listaUsuarios.find(u => u.idUsuario === idUsuario);
    return usuario ? `${usuario.nombres} ${usuario.apellidos}` : '';
  }

  eliminarCita(id: number) {
    this.cS.deleteCita(id).subscribe({
      next: () => {
        this.listarCitas();
        this.cdr.detectChanges();
      }, error: err => {
        console.log('Error al eliminar la cita:', err);
        this.cdr.detectChanges();
      }
    })
  }
}
