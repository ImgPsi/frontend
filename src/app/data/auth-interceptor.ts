import { HttpClient, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { TokenStorage } from './token-storage';

/**
 * Anexa o access token nas chamadas à API e tenta renovar (refresh) uma
 * vez quando o backend responde 401, antes de desistir — o access token
 * dura só 30 minutos (ver `SIMPLE_JWT` no backend), e sem isso qualquer
 * sessão mais longa derrubaria o usuário sem aviso.
 *
 * Não cobre o "cold start" do Render gratuito (o serviço dorme após 15
 * min sem tráfego e demora ~1 min para acordar) — isso aparece como
 * timeout/502, não 401; o aviso de carregamento fica nas próprias telas
 * de login (ver `docs/fases/01-login.md`).
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const tokens = inject(TokenStorage);
  const http = inject(HttpClient);

  if (!req.url.startsWith(environment.apiUrl) || req.url.includes('/auth/refresh/')) {
    return next(req);
  }

  const access = tokens.accessToken();
  const autenticada = access ? req.clone({ setHeaders: { Authorization: `Bearer ${access}` } }) : req;

  return next(autenticada).pipe(
    catchError((erro: unknown) => {
      const refresh = tokens.refreshToken();
      if (erro instanceof HttpErrorResponse && erro.status === 401 && refresh) {
        return http.post<{ access: string }>(`${environment.apiUrl}/auth/refresh/`, { refresh }).pipe(
          switchMap((resp) => {
            tokens.atualizarAccess(resp.access);
            const retentativa = req.clone({ setHeaders: { Authorization: `Bearer ${resp.access}` } });
            return next(retentativa);
          }),
          catchError((erroRefresh: unknown) => {
            // refresh também expirou/foi invalidado: encerra a sessão local.
            tokens.limpar();
            return throwError(() => erroRefresh);
          }),
        );
      }
      return throwError(() => erro);
    }),
  );
};
