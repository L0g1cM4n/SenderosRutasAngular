import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AVISO_DEMO, CLUB } from '../../datos/club';
import { ConfigService } from '../../servicios/config.service';

@Component({
  selector: 'app-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class Footer {
  protected readonly config = inject(ConfigService);
  protected readonly club = signal(CLUB.nombre);
  protected readonly anio = signal(CLUB.anio);
  protected readonly lema = signal(CLUB.lema);
  protected readonly aviso = signal(AVISO_DEMO);
  protected readonly correo = signal(CLUB.correo);
}
