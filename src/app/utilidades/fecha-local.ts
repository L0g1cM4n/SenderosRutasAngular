/**
 * Devuelve la fecha en formato ISO `YYYY-MM-DD` usando los componentes
 * locales del navegador. Evita `toISOString()`, que convierte a UTC y puede
 * adelantar o atrasar el día según la zona horaria.
 */
export function fechaLocalISO(fecha: Date = new Date()): string {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}
