import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import {
  FormField,
  FormRoot,
  form,
  max,
  maxLength,
  min,
  minLength,
  required,
  validate,
} from '@angular/forms/signals';
import { Sendero } from '../../../modelos/sendero';
import { Estrellas, Opinion } from '../../../modelos/opinion';
import { OpinionesService } from '../../../servicios/opiniones.service';
import { EstadoVacio } from '../../../componentes/estado-vacio/estado-vacio';
import { IndicadorCarga } from '../../../componentes/indicador-carga/indicador-carga';
import { MensajeError } from '../../../componentes/mensaje-error/mensaje-error';

interface ModeloOpinion {
  autor: string;
  puntuacion: Estrellas;
  comentario: string;
}

@Component({
  selector: 'app-opiniones',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormField, FormRoot, IndicadorCarga, MensajeError, EstadoVacio],
  templateUrl: './opiniones.html',
  styleUrl: './opiniones.css',
})
export class Opiniones {
  readonly sendero = input<Sendero | null>(null);

  protected readonly servicio = inject(OpinionesService);
  protected readonly enviado = signal(false);
  protected readonly modelo = signal<ModeloOpinion>({
    autor: '',
    puntuacion: 5,
    comentario: '',
  });

  protected readonly formulario = form(
    this.modelo,
    (camino) => {
      required(camino.autor, { message: 'Escribe tu nombre.' });
      minLength(camino.autor, 2, { message: 'El nombre debe tener al menos 2 caracteres.' });
      maxLength(camino.autor, 40, { message: 'El nombre no puede superar 40 caracteres.' });
      required(camino.puntuacion, { message: 'Indica una puntuación.' });
      min(camino.puntuacion, 1, { message: 'La puntuación mínima es 1.' });
      max(camino.puntuacion, 5, { message: 'La puntuación máxima es 5.' });
      validate(camino.puntuacion, ({ value }) =>
        Number.isInteger(value())
          ? null
          : {
              kind: 'puntuacionEntera',
              message: 'La puntuación debe ser un número entero.',
            },
      );
      required(camino.comentario, { message: 'Escribe un comentario.' });
      minLength(camino.comentario, 10, {
        message: 'El comentario debe tener al menos 10 caracteres.',
      });
      maxLength(camino.comentario, 300, {
        message: 'El comentario no puede superar 300 caracteres.',
      });
    },
    {
      submission: {
        action: async (campo) => {
          const sendero = this.sendero();
          if (!sendero) {
            return;
          }
          const valor = campo().value();
          this.servicio.agregar({
            autor: valor.autor,
            puntuacion: valor.puntuacion,
            comentario: valor.comentario,
            senderoId: sendero.id,
          });
          this.modelo.set({ autor: '', puntuacion: 5, comentario: '' });
          this.formulario().reset({ autor: '', puntuacion: 5, comentario: '' });
          this.enviado.set(true);
        },
      },
    },
  );

  protected readonly opiniones = computed<readonly Opinion[]>(() => {
    const sendero = this.sendero();
    return sendero ? this.servicio.porSendero(sendero.id) : [];
  });
  protected readonly media = computed(() => {
    const sendero = this.sendero();
    return sendero ? this.servicio.promedio(sendero.id) : 0;
  });
  protected readonly mediaRedondeada = computed(() => Math.round(this.media()));

  constructor() {
    effect(() => {
      const sendero = this.sendero();
      if (sendero) {
        this.servicio.cargar(sendero.id);
      }
    });
  }

  protected estrellas(puntuacion: number): string {
    return '★'.repeat(puntuacion) + '☆'.repeat(Math.max(0, 5 - puntuacion));
  }

  protected formatearFecha(fecha: string): string {
    const valor = new Date(`${fecha}T00:00:00`);
    if (Number.isNaN(valor.getTime())) {
      return fecha;
    }
    return new Intl.DateTimeFormat('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(valor);
  }

  protected reintentar(): void {
    this.servicio.recargar();
  }

  protected errorDe(campo: 'autor' | 'puntuacion' | 'comentario'): string {
    const estado = this.formulario[campo]();
    if (!estado.touched() || !estado.invalid()) {
      return '';
    }
    return estado.errors()[0]?.message ?? 'Revisa este campo.';
  }
}
