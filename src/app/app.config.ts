import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeng/themes/aura';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideAnimationsAsync(),
    provideRouter(
      routes,
      // Ao voltar (botão "voltar" do navegador), a página volta para onde estava;
      // links com #fragmento rolam até a seção.
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' }),
      // O parâmetro ":id" da rota chega direto como input() do componente.
      withComponentInputBinding(),
    ),
    providePrimeNG({
        theme: {
            preset: Aura
        }
    })
  ]
};
