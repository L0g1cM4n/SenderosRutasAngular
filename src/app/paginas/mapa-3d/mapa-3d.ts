import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ConfigService } from '../../servicios/config.service';

@Component({
  selector: 'app-mapa-3d',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  templateUrl: './mapa-3d.html',
  styleUrl: './mapa-3d.css',
})
export class Mapa3D {
  private readonly router = inject(Router);
  protected readonly config = inject(ConfigService);

  protected desactivarBeta(): void {
    this.config.desactivarBeta();
    void this.router.navigateByUrl('/');
  }
}
