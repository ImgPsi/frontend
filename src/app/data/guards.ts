import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Store } from './store';

// A partir da Fase 1, `store.login()` já checa presença e validade do
// token JWT (ver `data/token-storage.ts`) — por isso os guards não
// mudaram: continuam só perguntando "quem está logado agora".

/** Área da psicóloga: precisa estar logada como psicóloga. */
export const psicologaGuard: CanActivateFn = () => {
  const store = inject(Store);
  const router = inject(Router);
  return store.login()?.tipo === 'psicologa' ? true : router.createUrlTree(['/entrar']);
};

/** Área do paciente: precisa estar logado como paciente (o acesso começa pelo blog da psicóloga). */
export const pacienteGuard: CanActivateFn = () => {
  const store = inject(Store);
  const router = inject(Router);
  if (store.login()?.tipo === 'paciente' && store.pacienteLogado()) return true;
  return router.createUrlTree(['/site', store.site().slug, 'acesso']);
};
