import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Store } from './store';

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
