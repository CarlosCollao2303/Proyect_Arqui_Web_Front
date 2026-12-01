import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';
import { roleGuard } from './core/guards/role-guard';
import { invitadoGuard } from './core/guards/invitado-guard';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () => import('./components/homecomponent/homecomponent').then((module) => module.Homecomponent),
    },
    {
        path: 'login',
        loadComponent: () => import('./components/logincomponent/logincomponent').then((module) => module.Logincomponent),
    },
    {
        // Registro publico: solo crea cuentas de paciente
        path: 'registro',
        loadComponent: () => import('./components/registrocomponent/registrocomponent').then((module) => module.Registrocomponent),
        canActivate: [invitadoGuard],
    },
    {
        path: 'acceso-denegado',
        loadComponent: () => import('./components/accesodenegadocomponent/accesodenegadocomponent').then((module) => module.Accesodenegadocomponent),
    },
    {
        path: 'tratamientos',
        loadComponent: () => import('./components/tratamientoscomponent/tratamientoscomponent').then((module) => module.Tratamientoscomponent),
        canActivate: [authGuard, roleGuard],
        data: { roles: ['ADMIN', 'MEDICO'] },
        children: [
            {
                path: '',
                redirectTo: 'listar',
                pathMatch: 'full'
            },
            {
                path: 'listar',
                loadComponent: () => import('./components/tratamientoscomponent/tlistarcomponent/tlistarcomponent').then((module) => module.Tlistarcomponent),
            },
            {
                path: 'insertar',
                loadComponent: () => import('./components/tratamientoscomponent/tinsertarcomponent/tinsertarcomponent').then((module) => module.Tinsertarcomponent),
            },
            {
                path: 'actualizar/:id',
                loadComponent: () => import('./components/tratamientoscomponent/tinsertarcomponent/tinsertarcomponent').then((module) => module.Tinsertarcomponent),
            }
        ],
    },
    {
        path: 'diagnosticos',
        loadComponent: () => import('./components/diagnosticoscomponent/diagnosticoscomponent').then((module) => module.Diagnosticoscomponent),
        canActivate: [authGuard, roleGuard],
        data: { roles: ['ADMIN', 'MEDICO'] },
        children: [
            { path: '', redirectTo: 'listar', pathMatch: 'full' },
            { path: 'listar', loadComponent: () => import('./components/diagnosticoscomponent/dlistarcomponent/dlistarcomponent').then((module) => module.Dlistarcomponent) },
            { path: 'insertar', loadComponent: () => import('./components/diagnosticoscomponent/dinsertarcomponent/dinsertarcomponent').then((module) => module.Dinsertarcomponent) },
            { path: 'detalle/:id', loadComponent: () => import('./components/diagnosticoscomponent/ddetallecomponent/ddetallecomponent').then((module) => module.Ddetallecomponent) },
            { path: 'actualizar/:id', loadComponent: () => import('./components/diagnosticoscomponent/dinsertarcomponent/dinsertarcomponent').then((module) => module.Dinsertarcomponent) },
        ],
    },
    {
        path: 'examenes',
        loadComponent: () => import('./components/examenescomponent/examenescomponent').then((module) => module.Examenescomponent),
        canActivate: [authGuard, roleGuard],
        data: { roles: ['ADMIN', 'MEDICO'] },
        children: [
            { path: '', redirectTo: 'listar', pathMatch: 'full' },
            { path: 'listar', loadComponent: () => import('./components/examenescomponent/elistarcomponent/elistarcomponent').then((module) => module.Elistarcomponent) },
            { path: 'insertar', loadComponent: () => import('./components/examenescomponent/einsertarcomponent/einsertarcomponent').then((module) => module.Einsertarcomponent) },
            { path: 'actualizar/:id', loadComponent: () => import('./components/examenescomponent/einsertarcomponent/einsertarcomponent').then((module) => module.Einsertarcomponent) },
        ],
    },
    {
        path: 'recetas',
        loadComponent: () => import('./components/recetascomponent/recetascomponent').then((module) => module.Recetascomponent),
        canActivate: [authGuard, roleGuard],
        data: { roles: ['ADMIN', 'MEDICO'] },
        children: [
            { path: '', redirectTo: 'listar', pathMatch: 'full' },
            { path: 'listar', loadComponent: () => import('./components/recetascomponent/rlistarcomponent/rlistarcomponent').then((module) => module.Rlistarcomponent) },
            { path: 'detalle/:id', loadComponent: () => import('./components/recetascomponent/rdetallecomponent/rdetallecomponent').then((module) => module.Rdetallecomponent) },
            { path: 'insertar', loadComponent: () => import('./components/recetascomponent/rinsertarcomponent/rinsertarcomponent').then((module) => module.Rinsertarcomponent) },
            { path: 'actualizar/:id', loadComponent: () => import('./components/recetascomponent/rinsertarcomponent/rinsertarcomponent').then((module) => module.Rinsertarcomponent) },
        ],
    },
    {
        path: 'citas',
        loadComponent: () => import('./components/citascomponent/citascomponent').then((module) => module.Citascomponent),
        canActivate: [authGuard, roleGuard],
        data: { roles: ['ADMIN', 'MEDICO', 'PACIENTE'] },
        children: [
            { path: '', redirectTo: 'listar', pathMatch: 'full' },
            { path: 'listar', loadComponent: () => import('./components/citascomponent/clistarcomponent/clistarcomponent').then((module) => module.Clistarcomponent), canActivate: [roleGuard], data: { roles: ['ADMIN', 'MEDICO'] } },
            // PACIENTE tambien: agenda su propia teleconsulta (el back usa su id del token)
            { path: 'insertar', loadComponent: () => import('./components/citascomponent/cinsertarcomponent/cinsertarcomponent').then((module) => module.Cinsertarcomponent), canActivate: [roleGuard], data: { roles: ['ADMIN', 'MEDICO', 'PACIENTE'] } },
            { path: 'actualizar/:id', loadComponent: () => import('./components/citascomponent/cinsertarcomponent/cinsertarcomponent').then((module) => module.Cinsertarcomponent), canActivate: [roleGuard], data: { roles: ['ADMIN', 'MEDICO'] } },
            { path: 'estado', loadComponent: () => import('./components/citascomponent/cestadocomponent/cestadocomponent').then((module) => module.Cestadocomponent) },
            // Asistente de síntomas con IA: lo usan pacientes, médicos y administradores
            { path: 'asistente', loadComponent: () => import('./components/citascomponent/casistentecomponent/casistentecomponent').then((module) => module.Casistentecomponent) },
            { path: 'videollamada/:id', loadComponent: () => import('./components/citascomponent/cvideollamadacomponent/cvideollamadacomponent').then((module) => module.Cvideollamadacomponent) },
        ],
    },
    {
        path: 'historiasclinicas',
        loadComponent: () => import('./components/historiasclinicascomponent/historiasclinicascomponent').then((module) => module.Historiasclinicascomponent),
        canActivate: [authGuard, roleGuard],
        // PACIENTE entra solo a "mi-historial"; el resto es del personal
        data: { roles: ['ADMIN', 'MEDICO', 'PACIENTE'] },
        children: [
            { path: '', redirectTo: 'listar', pathMatch: 'full' },
            { path: 'listar', loadComponent: () => import('./components/historiasclinicascomponent/hlistarcomponent/hlistarcomponent').then((module) => module.Hlistarcomponent), canActivate: [roleGuard], data: { roles: ['ADMIN', 'MEDICO'] } },
            { path: 'insertar', loadComponent: () => import('./components/historiasclinicascomponent/hinsertarcomponent/hinsertarcomponent').then((module) => module.Hinsertarcomponent), canActivate: [roleGuard], data: { roles: ['ADMIN', 'MEDICO'] } },
            { path: 'actualizar/:id', loadComponent: () => import('./components/historiasclinicascomponent/hinsertarcomponent/hinsertarcomponent').then((module) => module.Hinsertarcomponent), canActivate: [roleGuard], data: { roles: ['ADMIN', 'MEDICO'] } },
            { path: 'historial/:id', loadComponent: () => import('./components/historiasclinicascomponent/hhistorialcomponent/hhistorialcomponent').then((module) => module.Hhistorialcomponent), canActivate: [roleGuard], data: { roles: ['ADMIN', 'MEDICO'] } },
            { path: 'mi-historial', loadComponent: () => import('./components/historiasclinicascomponent/hhistorialcomponent/hhistorialcomponent').then((module) => module.Hhistorialcomponent), canActivate: [roleGuard], data: { roles: ['PACIENTE'] } },
        ],
    },
    {
        path: 'especialidades',
        loadComponent: () => import('./components/especialidadescomponent/especialidadescomponent').then((module) => module.Especialidadescomponent),
        canActivate: [authGuard, roleGuard],
        data: { roles: ['ADMIN', 'MEDICO', 'PACIENTE'] },
        children: [
            { path: '', redirectTo: 'listar', pathMatch: 'full' },
            { path: 'listar', loadComponent: () => import('./components/especialidadescomponent/eslistarcomponent/eslistarcomponent').then((module) => module.Eslistarcomponent), canActivate: [roleGuard], data: { roles: ['ADMIN', 'MEDICO'] } },
            { path: 'insertar', loadComponent: () => import('./components/especialidadescomponent/esinsertarcomponent/esinsertarcomponent').then((module) => module.Esinsertarcomponent), canActivate: [roleGuard], data: { roles: ['ADMIN'] } },
            { path: 'actualizar/:id', loadComponent: () => import('./components/especialidadescomponent/esinsertarcomponent/esinsertarcomponent').then((module) => module.Esinsertarcomponent), canActivate: [roleGuard], data: { roles: ['ADMIN'] } },
            { path: 'medicos', loadComponent: () => import('./components/especialidadescomponent/esmedicoscomponent/esmedicoscomponent').then((module) => module.Esmedicoscomponent) },
        ],
    },
    {
        path: 'roles',
        loadComponent: () => import('./components/rolescomponent/rolescomponent').then((module) => module.Rolescomponent),
        canActivate: [authGuard, roleGuard],
        data: { roles: ['ADMIN'] },
        children: [
            { path: '', redirectTo: 'listar', pathMatch: 'full' },
            { path: 'listar', loadComponent: () => import('./components/rolescomponent/rolistarcomponent/rolistarcomponent').then((module) => module.Rolistarcomponent) },
            { path: 'insertar', loadComponent: () => import('./components/rolescomponent/roinsertarcomponent/roinsertarcomponent').then((module) => module.Roinsertarcomponent) },
            { path: 'actualizar/:id', loadComponent: () => import('./components/rolescomponent/roinsertarcomponent/roinsertarcomponent').then((module) => module.Roinsertarcomponent) },
        ],
    },
    {
        path: 'usuarios',
        loadComponent: () => import('./components/usuarioscomponent/usuarioscomponent').then((module) => module.Usuarioscomponent),
        canActivate: [authGuard, roleGuard],
        data: { roles: ['ADMIN', 'MEDICO'] },
        children: [
            { path: '', redirectTo: 'listar', pathMatch: 'full' },
            { path: 'listar', loadComponent: () => import('./components/usuarioscomponent/ulistarcomponent/ulistarcomponent').then((module) => module.Ulistarcomponent) },
            { path: 'insertar', loadComponent: () => import('./components/usuarioscomponent/uinsertarcomponent/uinsertarcomponent').then((module) => module.Uinsertarcomponent), canActivate: [roleGuard], data: { roles: ['ADMIN'] } },
            { path: 'actualizar/:id', loadComponent: () => import('./components/usuarioscomponent/uinsertarcomponent/uinsertarcomponent').then((module) => module.Uinsertarcomponent), canActivate: [roleGuard], data: { roles: ['ADMIN'] } },
            { path: 'asignar/:id', loadComponent: () => import('./components/usuarioscomponent/uasignarcomponent/uasignarcomponent').then((module) => module.Uasignarcomponent), canActivate: [roleGuard], data: { roles: ['ADMIN'] } },
        ],
    },
    {
        path: 'reportes',
        loadComponent: () => import('./components/reportescomponent/reportescomponent').then((module) => module.Reportescomponent),
        canActivate: [authGuard, roleGuard],
        data: { roles: ['ADMIN', 'MEDICO'] },
        children: [
            { path: '', redirectTo: 'examenes-pendientes', pathMatch: 'full' },
            { path: 'examenes-pendientes', loadComponent: () => import('./components/reportescomponent/repexamenespendientescomponent/repexamenespendientescomponent').then((module) => module.Repexamenespendientescomponent) },
            { path: 'examenes-por-paciente', loadComponent: () => import('./components/reportescomponent/repexamenespacientecomponent/repexamenespacientecomponent').then((module) => module.Repexamenespacientecomponent) },
            { path: 'tiempo-entrega-examenes', loadComponent: () => import('./components/reportescomponent/reptiempoexamenescomponent/reptiempoexamenescomponent').then((module) => module.Reptiempoexamenescomponent) },
            { path: 'citas-por-especialidad', loadComponent: () => import('./components/reportescomponent/repcitasespecialidadcomponent/repcitasespecialidadcomponent').then((module) => module.Repcitasespecialidadcomponent) },
            { path: 'evolucion-mensual-citas', loadComponent: () => import('./components/reportescomponent/repevolucioncitascomponent/repevolucioncitascomponent').then((module) => module.Repevolucioncitascomponent) },
            { path: 'espera-por-medico', loadComponent: () => import('./components/reportescomponent/repesperamedicocomponent/repesperamedicocomponent').then((module) => module.Repesperamedicocomponent), canActivate: [roleGuard], data: { roles: ['ADMIN'] } },
            { path: 'diagnosticos-por-historia', loadComponent: () => import('./components/reportescomponent/repdiagnosticoshistoriacomponent/repdiagnosticoshistoriacomponent').then((module) => module.Repdiagnosticoshistoriacomponent) },
            { path: 'notificaciones-por-estado', loadComponent: () => import('./components/reportescomponent/repnotificacionesestadocomponent/repnotificacionesestadocomponent').then((module) => module.Repnotificacionesestadocomponent) },
            { path: 'diagnosticos-frecuentes', loadComponent: () => import('./components/reportescomponent/repdiagnosticosfrecuentescomponent/repdiagnosticosfrecuentescomponent').then((module) => module.Repdiagnosticosfrecuentescomponent) },
            { path: 'medicos-por-especialidad', loadComponent: () => import('./components/reportescomponent/repmedicosespecialidadcomponent/repmedicosespecialidadcomponent').then((module) => module.Repmedicosespecialidadcomponent), canActivate: [roleGuard], data: { roles: ['ADMIN'] } },
            { path: 'medicamentos-mas-recetados', loadComponent: () => import('./components/reportescomponent/repmedicamentosrecetadoscomponent/repmedicamentosrecetadoscomponent').then((module) => module.Repmedicamentosrecetadoscomponent) },
            { path: 'citas-por-medico', loadComponent: () => import('./components/reportescomponent/repcitasmedicocomponent/repcitasmedicocomponent').then((module) => module.Repcitasmedicocomponent) },
        ],
    },
    {
        path: 'notificaciones',
        loadComponent: () => import('./components/notificacionescomponent/notificacionescomponent').then((module) => module.Notificacionescomponent),
        canActivate: [authGuard, roleGuard],
        data: { roles: ['ADMIN', 'MEDICO'] },
        children: [
            { path: '', redirectTo: 'listar', pathMatch: 'full' },
            { path: 'listar', loadComponent: () => import('./components/notificacionescomponent/nlistarcomponent/nlistarcomponent').then((module) => module.Nlistarcomponent) },
            { path: 'enviar', loadComponent: () => import('./components/notificacionescomponent/nenviarcomponent/nenviarcomponent').then((module) => module.Nenviarcomponent) },
        ],
    },
    {
        path: 'detallehistorial',
        loadComponent: () => import('./components/detallehistorialcomponent/detallehistorialcomponent').then((module) => module.Detallehistorialcomponent),
        canActivate: [authGuard, roleGuard],
        data: { roles: ['ADMIN', 'MEDICO'] },
        children: [
            { path: '', redirectTo: 'listar', pathMatch: 'full' },
            { path: 'listar', loadComponent: () => import('./components/detallehistorialcomponent/dhlistarcomponent/dhlistarcomponent').then((module) => module.Dhlistarcomponent) },
            { path: 'insertar', loadComponent: () => import('./components/detallehistorialcomponent/dhinsertarcomponent/dhinsertarcomponent').then((module) => module.Dhinsertarcomponent) },
            { path: 'actualizar/:id', loadComponent: () => import('./components/detallehistorialcomponent/dhinsertarcomponent/dhinsertarcomponent').then((module) => module.Dhinsertarcomponent) },
        ],
    },
];
