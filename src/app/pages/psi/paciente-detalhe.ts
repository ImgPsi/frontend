import { Component, computed, inject, input } from '@angular/core';
import { Store } from '../../data/store';
import { Toast } from '../../data/toast';
import { diaMes, idade, isoDate } from '../../data/util';
import { Band } from '../../shared/band';
import { Icon } from '../../shared/icon';
import { DiaMesPipe, IniciaisPipe } from '../../shared/pipes';
import { ConviteAcoes } from './convite-acoes';

/** Ficha do paciente com a lista de registros do prontuário (somente leitura). */
@Component({
  selector: 'app-paciente-detalhe',
  imports: [Band, Icon, IniciaisPipe, DiaMesPipe, ConviteAcoes],
  template: `
    <app-band titulo="Prontuário" subtitulo="Registros do paciente" [voltar]="true" />
    <main class="content">
      @if (paciente(); as p) {
        <div class="card">
          <div class="row">
            <span class="initials" style="width: 46px; height: 46px; font-size: 16px">{{ p.nome | iniciais }}</span>
            <div class="grow">
              <div class="strong">{{ p.nome }}</div>
              <div class="muted small">{{ anos() }} anos · desde {{ p.desde | diaMes }} · {{ p.notas.length }} {{ p.notas.length === 1 ? 'registro' : 'registros' }}</div>
            </div>
            @if (p.ativo) {
              <span class="badge pos">Ativo</span>
            } @else {
              <span class="badge alert">Convite pendente</span>
            }
          </div>
          <div class="dados small">
            <span>{{ p.telefone }}</span><span>{{ p.email }}</span>
            @if (p.responsavelNome) {
              <span>Responsável: {{ p.responsavelNome }}</span>
            }
          </div>
          @if (!p.ativo) {
            @if (p.convite) {
              <app-convite-acoes [paciente]="p" />
            } @else {
              <button type="button" class="btn outline small-btn" style="margin-top: 10px" (click)="gerarConvite(p.id)">Gerar link de acesso</button>
            }
          }
        </div>

        <div class="notice info small" style="margin-top: 12px">
          <app-icon nome="cadeado" [tamanho]="18" />
          <span class="strong">Criptografado · LGPD e Res. CFP nº 5/2025</span>
        </div>

        <h2 class="section-title">Registros</h2>
        @for (n of notas(); track n.id; let i = $index) {
          <div class="card">
            <div class="row">
              <span class="time-box" style="min-width: 40px">{{ notas().length - i }}</span>
              <div class="grow">
                <div class="muted small strong">{{ quando(n.data) }}</div>
                @if (n.temas.length) {
                  <div class="muted small">{{ n.temas.join(' · ') }}</div>
                }
              </div>
            </div>
            <p class="small" style="margin: 10px 0 0; line-height: 1.55">{{ n.texto }}</p>
          </div>
        } @empty {
          <div class="card empty">Nenhum registro ainda. A evolução é registrada pelo botão "Prontuário" de cada sessão na Agenda.</div>
        }
      } @else {
        <div class="card empty">Paciente não encontrado.</div>
      }
    </main>
  `,
  styles: `.dados { display: flex; flex-wrap: wrap; gap: 4px 14px; color: var(--ink-soft); margin-top: 12px; }`,
})
export class PacienteDetalhe {
  readonly id = input<string>('');
  private readonly store = inject(Store);
  private readonly toast = inject(Toast);

  protected readonly paciente = computed(() => this.store.paciente(this.id()));
  protected readonly notas = computed(() => [...(this.paciente()?.notas ?? [])].reverse());
  protected readonly anos = computed(() => idade(this.paciente()?.nascimento ?? ''));

  protected quando(iso: string): string {
    return diaMes(isoDate(new Date(iso)));
  }

  protected gerarConvite(id: string): void {
    this.store.novoConvite(id);
    this.toast.show('Link de acesso gerado.');
  }
}
