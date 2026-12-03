import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { AVISO_DEMO, CUENTAS_DEMO, CuentaDemo } from '../../datos/club';
import { AuthService } from '../../servicios/auth.service';
import { ConfigService } from '../../servicios/config.service';

@Component({
  selector: 'app-login',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly ruta = inject(ActivatedRoute);
  protected readonly config = inject(ConfigService);

  protected readonly cuentas = CUENTAS_DEMO;
  protected readonly aviso = AVISO_DEMO;
  protected readonly correo = signal('');
  protected readonly clave = signal('');
  protected readonly error = signal('');
  protected readonly mostrarClave = signal(false);
  protected readonly authState = this.auth;

  protected usarCuenta(cuenta: CuentaDemo): void {
    this.correo.set(cuenta.correo);
    this.clave.set(cuenta.clave);
    this.error.set('');
  }

  protected actualizarCorreo(evento: Event): void {
    this.correo.set((evento.target as HTMLInputElement).value);
  }

  protected actualizarClave(evento: Event): void {
    this.clave.set((evento.target as HTMLInputElement).value);
  }

  protected enviar(evento: Event): void {
    evento.preventDefault();
    if (!this.correo().trim() || !this.clave()) {
      this.error.set('Introduce tu correo y tu contraseña.');
      return;
    }
    const correcto = this.auth.iniciarSesion(this.correo(), this.clave());
    if (!correcto) {
      this.error.set('Las credenciales no son válidas. Revisa los datos de demostración.');
      return;
    }
    this.error.set('');
    void this.router.navigateByUrl(this.destinoSeguro());
  }

  protected cerrarSesion(): void {
    this.auth.cerrarSesion();
  }

  protected alternarBeta(): void {
    this.config.alternarBeta();
  }

  private destinoSeguro(): string {
    const solicitado = this.ruta.snapshot.queryParamMap.get('returnUrl') ?? '/';
    return solicitado.startsWith('/') && !solicitado.startsWith('//') ? solicitado : '/';
  }
}
