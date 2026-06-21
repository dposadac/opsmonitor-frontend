import type { App } from 'vue'
import PrimeVue from 'primevue/config'
import Aura from '@primeuix/themes/aura'
import ToastService from 'primevue/toastservice'
import ConfirmationService from 'primevue/confirmationservice'

import 'primeicons/primeicons.css'

/**
 * Configuración transversal de PrimeVue.
 * Se registra una sola vez en el bootstrap (main.ts) y queda disponible
 * para toda la app. Centralizar aquí evita repetir setup por feature (DRY).
 */
export function installPrimeVue(app: App): void {
  app.use(PrimeVue, {
    ripple: true,
    theme: {
      preset: Aura,
      options: {
        // Modo oscuro controlado por la clase `.app-dark` en <html>.
        darkModeSelector: '.app-dark',
        cssLayer: false,
      },
    },
  })

  app.use(ToastService)
  app.use(ConfirmationService)
}
