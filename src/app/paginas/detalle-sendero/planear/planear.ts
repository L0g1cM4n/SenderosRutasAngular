import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  FormField,
  FormRoot,
  email,
  form,
  max,
  maxLength,
  min,
  minLength,
  required,
  validate,
} from '@angular/forms/signals';
import { ConCambios } from '../../../guards/cambios.guard';
import { Sendero } from '../../../modelos/sendero';
import { fechaLocalISO } from '../../../utilidades/fecha-local';

export interface PlanSalida {
  nombre: string;
  correo: string;
  fecha: string;
  participantes: number;
  observaciones: string;
}

const MODELO_INICIAL: PlanSalida = {
  nombre: '',
  correo: '',
  fecha: '',
  participantes: 2,
  observaciones: '',
};

const CLAVE_PLANES = 'senderos.planes.v1';

@Component({
  selector: 'app-planear',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormField, FormRoot, RouterLink],
  templateUrl: './planear.html',
  styleUrl: './planear.css',
})
export class Planear implements ConCambios {
  readonly sendero = input<Sendero | null>(null);

  protected readonly hoy = fechaLocalISO();
  protected readonly confirmado = signal<PlanSalida | null>(null);
  protected readonly equipo = signal<Record<string, boolean>>({});
  protected readonly modelo = signal<PlanSalida>({ ...MODELO_INICIAL });

  protected readonly formulario = form(
    this.modelo,
    (camino) => {
      required(camino.nombre, { message: 'Indica tu nombre.' });
      minLength(camino.nombre, 2, { message: 'El nombre debe tener al menos 2 caracteres.' });
      maxLength(camino.nombre, 60, { message: 'El nombre no puede superar 60 caracteres.' });
      required(camino.correo, { message: 'Indica tu correo electrónico.' });
      email(camino.correo, { message: 'Introduce un correo válido.' });
      required(camino.fecha, { message: 'Elige una fecha para la salida.' });
      validate(camino.fecha, ({ value }) => {
        const fecha = value();
        if (!fecha) {
          return null;
        }
        const seleccionada = new Date(`${fecha}T00:00:00`);
        if (Number.isNaN(seleccionada.getTime())) {
          return { kind: 'fechaInvalida', message: 'Introduce una fecha válida.' };
        }
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        return seleccionada < hoy
          ? { kind: 'fechaPasada', message: 'La fecha no puede ser anterior a hoy.' }
          : null;
      });
      required(camino.participantes, { message: 'Indica cuántas personas vais.' });
      min(camino.participantes, 1, { message: 'Debe haber al menos 1 participante.' });
      max(camino.participantes, 12, { message: 'El máximo es 12 participantes por salida.' });
      validate(camino.participantes, ({ value }) =>
        Number.isInteger(value())
          ? null
          : {
              kind: 'participantesEnteros',
              message: 'Indica un número entero de participantes.',
            },
      );
      maxLength(camino.observaciones, 300, {
        message: 'Las observaciones no pueden superar 300 caracteres.',
      });
    },
    {
      submission: {
        action: async (campo) => {
          const valor = campo().value();
          const plan: PlanSalida = {
            nombre: valor.nombre.trim(),
            correo: valor.correo.trim(),
            fecha: valor.fecha,
            participantes: valor.participantes,
            observaciones: valor.observaciones.trim(),
          };
          this.guardarPlan(plan);
          this.confirmado.set(plan);
          this.modelo.set({ ...MODELO_INICIAL });
          this.formulario().reset({ ...MODELO_INICIAL });
        },
      },
    },
  );

  protected readonly equipamiento = computed(() => this.sendero()?.equipamiento ?? []);
  protected readonly marcados = computed(
    () => Object.values(this.equipo()).filter((listo) => listo).length,
  );

  constructor() {
    effect(() => {
      const sendero = this.sendero();
      if (sendero) {
        this.equipo.set(
          Object.fromEntries(sendero.equipamiento.map((objeto) => [objeto, false])),
        );
      }
    });
  }

  tieneCambios(): boolean {
    return this.confirmado() === null && this.formulario().dirty();
  }

  protected marcarEquipo(objeto: string): void {
    this.equipo.update((estado) => ({ ...estado, [objeto]: !estado[objeto] }));
  }

  protected nuevaSalida(): void {
    this.confirmado.set(null);
    this.modelo.set({ ...MODELO_INICIAL });
  }

  protected errorDe(campo: keyof PlanSalida): string {
    const estado = this.formulario[campo]();
    if (!estado.touched() || !estado.invalid()) {
      return '';
    }
    return estado.errors()[0]?.message ?? 'Revisa este campo.';
  }

  protected formatearFecha(fecha: string): string {
    const valor = new Date(`${fecha}T00:00:00`);
    if (Number.isNaN(valor.getTime())) {
      return fecha;
    }
    return new Intl.DateTimeFormat('es-ES', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(valor);
  }

  private guardarPlan(plan: PlanSalida): void {
    try {
      const crudo = localStorage.getItem(CLAVE_PLANES);
      const planes: unknown = crudo ? JSON.parse(crudo) : [];
      const lista = Array.isArray(planes) ? planes : [];
      localStorage.setItem(
        CLAVE_PLANES,
        JSON.stringify([...lista, { ...plan, senderoId: this.sendero()?.id ?? '' }]),
      );
    } catch {
      // Sin persistencia disponible: la confirmación sigue visible en pantalla.
    }
  }
}
