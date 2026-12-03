import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface Consejo {
  readonly id: string;
  readonly numero: string;
  readonly titulo: string;
  readonly resumen: string;
  readonly detalles: readonly string[];
  readonly icono: string;
}

@Component({
  selector: 'app-guia-seguridad',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  templateUrl: './guia-seguridad.html',
  styleUrl: './guia-seguridad.css',
})
export class GuiaSeguridad {
  protected readonly consejos: readonly Consejo[] = [
    {
      id: 'agua',
      numero: '01',
      titulo: 'Lleva suficiente agua',
      resumen: 'La sed llega tarde: hidrátate antes de tenerla.',
      detalles: [
        'Calcula al menos medio litro por hora de marcha y añade una reserva de seguridad.',
        'En rutas largas o con calor, lleva un litro extra y sales de agua en el refugio.',
        'No confíes en fuentes sin señalizar: el agua de montaña puede no ser potable.',
        'Bebe a sorbos frecuentes y come algo salado para retener líquidos.',
      ],
      icono: '💧',
    },
    {
      id: 'clima',
      numero: '02',
      titulo: 'Consulta las condiciones climáticas',
      resumen: 'La montaña cambia más rápido que la previsión.',
      detalles: [
        'Revisa la previsión la noche anterior y de nuevo antes de salir.',
        'Consulta el parte de nieve y el riesgo de tormentas en verano.',
        'Lleva siempre cortavientos y una capa térmica, incluso si hace sol.',
        'Si el tiempo empeora, da la vuelta: la cima puede esperar.',
      ],
      icono: '⛅',
    },
    {
      id: 'aviso',
      numero: '03',
      titulo: 'Informa a alguien sobre tu ruta',
      resumen: 'Un plan compartido es la mejor medida de seguridad.',
      detalles: [
        'Comunica el itinerario, el punto de inicio y la hora prevista de regreso.',
        'Deja una copia del track o del mapa a una persona de confianza.',
        'Acuerda una hora límite para dar aviso si no has regresado.',
        'Si cambias de plan, avisa también del cambio.',
      ],
      icono: '📣',
    },
  ];
}
