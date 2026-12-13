import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CLUB } from '../../datos/club';
import { ETIQUETA_ROL } from '../../modelos/usuario';
import { AuthService } from '../../servicios/auth.service';

interface AccesoPanel {
  readonly icono: string;
  readonly titulo: string;
  readonly texto: string;
  readonly ruta: string;
  readonly etiqueta: string;
}

@Component({
  selector: 'app-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  templateUrl: './panel.html',
  styleUrl: './panel.css',
})
export class Panel {
  private readonly auth = inject(AuthService);

  protected readonly club = CLUB;
  protected readonly usuario = this.auth.usuario;
  protected readonly etiquetaRol = computed(() => {
    const rol = this.auth.rol();
    return rol ? ETIQUETA_ROL[rol] : 'Invitado';
  });

  protected readonly accesos: readonly AccesoPanel[] = [
    {
      icono: '🥾',
      titulo: 'Catálogo de senderos',
      texto: 'Revisa las rutas publicadas, sus datos técnicos y el estado del catálogo.',
      ruta: '/senderos',
      etiqueta: 'Abrir catálogo',
    },
    {
      icono: '🏚️',
      titulo: 'Refugios del club',
      texto: 'Consulta capacidad, servicios y agua disponible en cada refugio.',
      ruta: '/refugios',
      etiqueta: 'Ver refugios',
    },
    {
      icono: '🧭',
      titulo: 'Guía de seguridad',
      texto: 'Comparte las recomendaciones básicas antes de organizar una salida.',
      ruta: '/guia',
      etiqueta: 'Abrir guía',
    },
  ];
}
