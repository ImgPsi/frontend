import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '../../data/store';
import { Band } from '../../shared/band';
import { Icon } from '../../shared/icon';
import { BrlPipe, DataCurtaPipe } from '../../shared/pipes';

@Component({
  selector: 'app-recibos',
  imports: [Band, Icon, BrlPipe, DataCurtaPipe],
  template: `
    <app-band visao="VISÃO DO PACIENTE" titulo="Recibos e notas" subtitulo="Para a sua declaração de imposto de renda" voltarPara="/paciente" />
    <main class="content">
      @for (r of recibos(); track r.id) {
        <div class="card">
          <div class="row">
            <span class="initials" style="width: 40px; height: 40px; border-radius: 12px"><app-icon nome="documento" [tamanho]="19" /></span>
            <div class="grow">
              <div class="strong">{{ r.tipo === 'NFS-e' ? 'Nota fiscal (NFS-e)' : 'Recibo Receita Saúde' }}</div>
              <div class="muted small">Sessão de {{ r.data | dataCurta }} · {{ r.valor | brl }}</div>
            </div>
            @if (r.status === 'transmitido') {
              <span class="badge pos">Emitido</span>
            } @else {
              <span class="badge alert">Em emissão</span>
            }
          </div>
          @if (r.status === 'transmitido') {
            <button type="button" class="btn outline small-btn" style="margin-top: 12px" (click)="abrir(r.id)">
              <app-icon nome="documento" [tamanho]="15" /> Baixar PDF
            </button>
          } @else {
            <p class="muted small" style="margin: 10px 0 0">A psicóloga confirma o recibo no app oficial da Receita Federal. Você será avisado quando estiver pronto.</p>
          }
        </div>
      } @empty {
        <div class="card empty">Nenhum recibo ainda. Eles aparecem aqui depois de cada pagamento.</div>
      }
      <div class="notice info small" style="margin-top: 16px">
        <span class="ico primary">i</span>
        <span>Os recibos do Receita Saúde também aparecem automaticamente na sua declaração pré-preenchida.</span>
      </div>
    </main>
  `,
})
export class Recibos {
  private readonly store = inject(Store);
  private readonly router = inject(Router);
  protected readonly recibos = computed(() =>
    this.store.recibos().filter((r) => r.pacienteId === this.store.pacienteLogado()?.id),
  );

  protected abrir(id: string): void {
    this.router.navigate(['/paciente/recibos', id]);
  }
}
