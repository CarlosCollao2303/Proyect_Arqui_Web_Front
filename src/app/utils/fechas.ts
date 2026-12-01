// El back manda las fechas como LocalDate ("2026-10-02"). new Date("2026-10-02") las
// interpreta como medianoche UTC, que en Perú (UTC-5) es el día anterior a las 19:00,
// y el datepicker muestra un día menos. Esto arma la fecha a medianoche LOCAL.
export function fechaLocal(valor: string | Date | null | undefined): Date | null {
  if (!valor) return null;
  if (valor instanceof Date) return valor;
  const [anio, mes, dia] = valor.substring(0, 10).split('-').map(Number);
  return new Date(anio, mes - 1, dia);
}

// Las citas viajan con fecha Y hora, sin zona horaria: "2026-12-01T15:30:00" (hora de Perú).
// No se usa toISOString() porque convierte a UTC y la hora llegaría 5 horas corrida.
export function fechaHoraParaApi(fecha: Date, hora: string): string {
  const dosDigitos = (n: number) => String(n).padStart(2, '0');
  return `${fecha.getFullYear()}-${dosDigitos(fecha.getMonth() + 1)}-${dosDigitos(fecha.getDate())}T${hora.substring(0, 5)}:00`;
}

// "15:30" a partir de "2026-12-01T15:30:00". Vacío si el valor no trae hora.
export function horaDe(valor: string | null | undefined): string {
  return valor && valor.length >= 16 ? valor.substring(11, 16) : '';
}

// "01/12/2026 15:30" para mostrar en tablas
export function fechaHoraTexto(valor: string | null | undefined): string {
  if (!valor) return '';
  const [anio, mes, dia] = valor.substring(0, 10).split('-');
  const hora = horaDe(valor);
  return `${dia}/${mes}/${anio}${hora ? ' ' + hora : ''}`;
}
