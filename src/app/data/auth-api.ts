import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface TokensResponse {
  access: string;
  refresh: string;
}

export interface LoginPsicologaResponse extends TokensResponse {
  psicologa: { id: number; nomeCompleto: string; slug: string };
}

export interface LoginPacienteResponse extends TokensResponse {
  paciente: { id: number; nome: string };
  psicologa: { id: number; nomeCompleto: string; slug: string; crp: string };
}

export interface ConviteInfoResponse {
  paciente: { nome: string; email: string };
  psicologa: { nomeCompleto: string; crp: string };
}

/**
 * Chamadas HTTP de autenticação (Fase 1 — ver `docs/fases/01-login.md`).
 * Só o `Store` fala com este serviço; as telas continuam falando só com
 * o `Store`, como antes de existir backend.
 */
@Injectable({ providedIn: 'root' })
export class AuthApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/auth`;

  loginPsicologa(email: string, senha: string): Observable<LoginPsicologaResponse> {
    return this.http.post<LoginPsicologaResponse>(`${this.base}/psicologa/login/`, { email, senha });
  }

  cadastrarPsicologa(dados: {
    nomeCompleto: string;
    email: string;
    cpf: string;
    crp: string;
    senha: string;
  }): Observable<LoginPsicologaResponse> {
    return this.http.post<LoginPsicologaResponse>(`${this.base}/psicologa/cadastro/`, {
      nome_completo: dados.nomeCompleto,
      email: dados.email,
      cpf: dados.cpf,
      crp: dados.crp,
      senha: dados.senha,
    });
  }

  loginPaciente(slug: string, email: string, senha: string): Observable<LoginPacienteResponse> {
    return this.http.post<LoginPacienteResponse>(`${this.base}/paciente/login/`, { slug, email, senha });
  }

  cadastrarPaciente(
    slug: string,
    dados: {
      nome: string;
      cpf: string;
      nascimento: string;
      telefone: string;
      email: string;
      senha: string;
      responsavelNome?: string;
      responsavelCpf?: string;
    },
  ): Observable<LoginPacienteResponse> {
    return this.http.post<LoginPacienteResponse>(`${this.base}/paciente/cadastro/`, {
      slug,
      nome: dados.nome,
      cpf: dados.cpf,
      nascimento: dados.nascimento,
      telefone: dados.telefone,
      email: dados.email,
      senha: dados.senha,
      responsavel_nome: dados.responsavelNome ?? '',
      responsavel_cpf: dados.responsavelCpf ?? '',
    });
  }

  conviteInfo(codigo: string): Observable<ConviteInfoResponse> {
    return this.http.get<ConviteInfoResponse>(`${this.base}/paciente/convite/${codigo}/`);
  }

  ativarConvite(codigo: string, senha: string): Observable<LoginPacienteResponse> {
    return this.http.post<LoginPacienteResponse>(`${this.base}/paciente/convite/ativar/`, { codigo, senha });
  }

  refresh(refresh: string): Observable<{ access: string }> {
    return this.http.post<{ access: string }>(`${this.base}/refresh/`, { refresh });
  }

  logout(refresh: string): Observable<void> {
    return this.http.post<void>(`${this.base}/logout/`, { refresh });
  }

  trocarSenha(atual: string, nova: string): Observable<void> {
    return this.http.post<void>(`${this.base}/senha/`, { atual, nova });
  }
}
