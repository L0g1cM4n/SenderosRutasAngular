import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  FormField,
  FormRoot,
  email,
  form,
  maxLength,
  minLength,
  required,
} from '@angular/forms/signals';
import { CLUB } from '../../datos/club';
import { ConCambios } from '../../guards/cambios.guard';

interface ModeloContacto {
  nombre: string;
  correo: string;
  mensaje: string;
}

const MODELO_INICIAL: ModeloContacto = {
  nombre: '',
  correo: '',
  mensaje: '',
};

@Component({
  selector: 'app-contacto',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, FormField, FormRoot],
  templateUrl: './contacto.html',
  styleUrl: './contacto.css',
})
export class Contacto implements ConCambios {
  protected readonly club = CLUB;
  protected readonly enviado = signal(false);
  protected readonly modelo = signal<ModeloContacto>({ ...MODELO_INICIAL });

  protected readonly formulario = form(
    this.modelo,
    (camino) => {
      required(camino.nombre, { message: 'El nombre es obligatorio.' });
      minLength(camino.nombre, 2, { message: 'El nombre debe tener al menos 2 caracteres.' });
      maxLength(camino.nombre, 60, { message: 'El nombre no puede superar 60 caracteres.' });
      required(camino.correo, { message: 'El correo es obligatorio.' });
      email(camino.correo, { message: 'Introduce un correo electrónico válido.' });
      required(camino.mensaje, { message: 'El mensaje es obligatorio.' });
      minLength(camino.mensaje, 20, { message: 'El mensaje debe tener al menos 20 caracteres.' });
      maxLength(camino.mensaje, 500, { message: 'El mensaje no puede superar 500 caracteres.' });
    },
    {
      submission: {
        action: async () => {
          this.enviado.set(true);
          this.modelo.set({ ...MODELO_INICIAL });
          this.formulario().reset({ ...MODELO_INICIAL });
        },
      },
    },
  );

  tieneCambios(): boolean {
    return this.formulario().dirty();
  }

  protected errorDe(campo: keyof ModeloContacto): string {
    const estado = this.formulario[campo]();
    if (!estado.touched() || !estado.invalid()) {
      return '';
    }
    return estado.errors()[0]?.message ?? 'Revisa este campo.';
  }
}
