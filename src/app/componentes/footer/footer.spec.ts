import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Footer } from './footer';
import { ConfigService } from '../../servicios/config.service';

describe('Footer', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Footer],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('muestra el nombre del club, el lema y el aviso de demostración', () => {
    const fixture = TestBed.createComponent(Footer);
    fixture.detectChanges();
    const texto = (fixture.nativeElement as HTMLElement).textContent ?? '';

    expect(texto).toContain('Club de Montaña Cumbre');
    expect(texto).toContain('Sube con cabeza, camina con respeto.');
    expect(texto).toContain('Datos y ubicaciones ficticias');
  });

  it('solo enlaza al mapa 3D cuando la beta está activada', () => {
    const config = TestBed.inject(ConfigService);
    const fixture = TestBed.createComponent(Footer);
    fixture.detectChanges();
    const elemento = fixture.nativeElement as HTMLElement;

    expect(elemento.querySelector('a[href="/mapa-3d"]')).toBeNull();

    config.activarBeta();
    fixture.detectChanges();

    expect(elemento.querySelector('a[href="/mapa-3d"]')).toBeTruthy();
  });
});
