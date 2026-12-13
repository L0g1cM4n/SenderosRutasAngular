import { fechaLocalISO } from './fecha-local';

describe('fechaLocalISO', () => {
  it('devuelve la fecha local con mes y día de dos dígitos', () => {
    expect(fechaLocalISO(new Date(2026, 3, 9, 12, 0, 0))).toBe('2026-04-09');
  });

  it('mantiene el día local al final del día', () => {
    expect(fechaLocalISO(new Date(2026, 11, 31, 23, 59, 59))).toBe('2026-12-31');
  });

  it('no depende de la representación UTC de la fecha', () => {
    expect(fechaLocalISO(new Date(2026, 0, 1, 0, 30, 0))).toBe('2026-01-01');
  });

  it('usa la fecha actual por defecto', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 6, 14, 15, 0, 0));

    try {
      expect(fechaLocalISO()).toBe('2026-07-14');
    } finally {
      vi.useRealTimers();
    }
  });
});
