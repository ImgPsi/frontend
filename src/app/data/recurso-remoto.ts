import { Signal, signal } from '@angular/core';
import { Observable, firstValueFrom } from 'rxjs';

/** Mensagem genérica quando a falha não tem uma mensagem mais específica do backend. */
const ERRO_PADRAO = 'Não foi possível carregar os dados agora. Tente de novo em instantes.';

export interface RecursoRemoto<T> {
  /** Último valor carregado com sucesso (`undefined` até a primeira carga). */
  readonly dados: Signal<T | undefined>;
  /** `true` só durante uma requisição de verdade — nunca ao reaproveitar o cache. */
  readonly carregando: Signal<boolean>;
  readonly erro: Signal<string | null>;

  /**
   * Garante que `dados` está disponível.
   *
   * - Se já existe um valor em cache e `forcar` não foi passado, não faz
   *   nenhuma requisição (é o caso de "voltei pra tela, os dados já estão aí").
   * - Se já existe uma requisição em andamento, outras chamadas (inclusive
   *   `forcar`) entram na mesma, em vez de disparar uma segunda — evita
   *   requisições duplicadas quando duas telas/componentes pedem o mesmo
   *   recurso ao mesmo tempo.
   * - Em caso de erro, `dados` não é alterado (o último valor bom continua
   *   disponível) e o recurso **não** fica marcado como carregado — por
   *   isso a próxima chamada tenta de novo normalmente.
   */
  carregar(opts?: { forcar?: boolean }): Promise<void>;

  /**
   * Marca o cache como desatualizado sem apagar `dados` nem disparar uma
   * requisição agora — a atualização de verdade só acontece na próxima
   * vez que algo chamar `carregar()` (por exemplo, a tela que também
   * mostra esse recurso, ao ser montada de novo). Use depois de uma
   * operação de criação/edição/exclusão que mexeu nesse dado em outro
   * lugar.
   */
  invalidar(): void;

  /**
   * Atualiza o cache diretamente, sem requisição — para quando a própria
   * tela já sabe o novo valor (ex.: resposta de um POST/PUT de edição) e
   * não faz sentido buscar de novo algo que acabamos de receber.
   */
  definir(valor: T): void;
}

/**
 * Cache de um recurso buscado numa API, com as regras descritas no plano de
 * cache/estado do projeto (ver `CLAUDE.md`): carregar uma vez, reaproveitar
 * ao navegar entre telas, não duplicar requisições simultâneas, e só buscar
 * de novo quando `invalidar()`/`carregar({ forcar: true })` forem chamados
 * explicitamente (normalmente depois de uma mutação) — nunca só porque o
 * componente foi remontado.
 *
 * Pensado para o padrão já usado em `Store` (signals + `firstValueFrom`,
 * ver `entrarPsicologa` etc.): cada domínio de dado (pacientes, sessões...)
 * cria um `RecursoRemoto` e expõe `dados`/`carregando`/`erro` do jeito que
 * os `computed()` de hoje já expõem o estado simulado — a tela não muda.
 */
export function criarRecursoRemoto<T>(
  buscar: () => Observable<T>,
  opts?: { formatarErro?: (erro: unknown) => string },
): RecursoRemoto<T> {
  const dados = signal<T | undefined>(undefined);
  const carregando = signal(false);
  const erro = signal<string | null>(null);
  /** `true` assim que o valor atual já veio de uma requisição bem-sucedida. */
  let cacheValido = false;
  /** Requisição em andamento, para toda chamada concorrente entrar na mesma. */
  let emVoo: Promise<void> | null = null;

  function carregar(carregarOpts?: { forcar?: boolean }): Promise<void> {
    if (emVoo) return emVoo;
    if (cacheValido && !carregarOpts?.forcar) return Promise.resolve();

    carregando.set(true);
    erro.set(null);
    emVoo = firstValueFrom(buscar())
      .then((valor) => {
        dados.set(valor);
        cacheValido = true;
      })
      .catch((e: unknown) => {
        erro.set(opts?.formatarErro?.(e) ?? ERRO_PADRAO);
        // `cacheValido` continua como estava: uma falha nunca "finge" sucesso.
      })
      .finally(() => {
        carregando.set(false);
        emVoo = null;
      });
    return emVoo;
  }

  function invalidar(): void {
    cacheValido = false;
  }

  function definir(valor: T): void {
    dados.set(valor);
    cacheValido = true;
  }

  return { dados, carregando, erro, carregar, invalidar, definir };
}
