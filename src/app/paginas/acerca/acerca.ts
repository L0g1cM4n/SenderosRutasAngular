import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CLUB } from '../../datos/club';

interface ValorDelClub {
  readonly icono: string;
  readonly titulo: string;
  readonly texto: string;
}

@Component({
  selector: 'app-acerca',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  templateUrl: './acerca.html',
  styleUrl: './acerca.css',
})
export class Acerca {
  protected readonly club = CLUB;

  protected readonly valores: readonly ValorDelClub[] = [
    {
      icono: '🧭',
      titulo: 'Rutas con información clara',
      texto:
        'Cada sendero incluye distancia, desnivel, dificultad y recomendaciones para que puedas decidir con criterio.',
    },
    {
      icono: '🤝',
      titulo: 'Comunidad y respeto',
      texto:
        'Compartimos la montaña, cuidamos los senderos y dejamos cada refugio mejor de como lo encontramos.',
    },
    {
      icono: '🛟',
      titulo: 'Seguridad primero',
      texto:
        'La guía del club resume las reglas básicas antes de salir: agua, previsión del tiempo y aviso a alguien de confianza.',
    },
  ];
}
