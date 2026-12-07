import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '../../data/store';
import { IniciaisPipe } from '../../shared/pipes';

@Component({
  selector: 'app-sala',
  imports: [RouterLink, IniciaisPipe],
  template: `
    <div class="sala">
      <div class="topo">
        <span class="view-tag">SALA DE VÍDEO · DEMONSTRAÇÃO</span>
        <span class="tempo">{{ sessao()?.hora ?? '' }} · {{ store.atendimento().duracao }} min</span>
      </div>
      <div class="video principal">
        @if (camera() && store.perfil().foto) {
          <img [src]="store.perfil().foto" alt="" />
        } @else {
          <div class="sem-video">{{ store.site().nomeExibicao }}</div>
        }
        <span class="nome">{{ store.site().nomeExibicao }}</span>
      </div>
      <div class="video eu">
        <span class="initials" style="width: 54px; height: 54px; font-size: 18px">{{ store.pacienteLogado()?.nome ?? 'Você' | iniciais }}</span>
        <span class="nome">Você</span>
      </div>
      <p class="aviso">Na versão final, a chamada usa um serviço de vídeo (ex.: Jitsi ou Daily) direto no navegador.</p>
      <div class="controles">
        <button type="button" [class.off]="!mic()" (click)="mic.set(!mic())">{{ mic() ? 'Microfone' : 'Mudo' }}</button>
        <button type="button" [class.off]="!camera()" (click)="camera.set(!camera())">{{ camera() ? 'Câmera' : 'Sem câmera' }}</button>
        <a class="sair" routerLink="/paciente">Sair</a>
      </div>
    </div>
  `,
  styles: `
    .sala { background: #17111F; min-height: calc(100vh - 30px); padding: 18px 16px 120px; color: #fff; position: relative; }
    .topo { display: flex; justify-content: space-between; align-items: center; }
    .tempo { font-size: 13px; opacity: .8; }
    .video { position: relative; border-radius: 22px; overflow: hidden; background: #2A2136; }
    .principal { margin-top: 16px; aspect-ratio: 3 / 4; }
    .principal img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 35%; }
    .sem-video { height: 100%; display: grid; place-items: center; font-family: var(--font-head); font-size: 20px; opacity: .7; }
    .nome { position: absolute; left: 12px; bottom: 12px; font-size: 12px; background: rgba(0,0,0,.45); padding: 4px 10px; border-radius: 999px; }
    .eu { position: absolute; right: 28px; top: 70px; width: 110px; height: 140px; display: grid; place-items: center; border: 2px solid var(--hilite); }
    .aviso { font-size: 12px; opacity: .65; text-align: center; margin: 14px 10px; }
    .controles { display: flex; gap: 10px; justify-content: center; }
    .controles button, .sair {
      border: 0; border-radius: 999px; padding: 12px 18px; font-weight: 600; font-size: 13.5px; background: #fff; color: var(--ink);
    }
    .controles button.off { background: #3A2F48; color: #fff; }
    .sair { background: var(--notif); color: #fff; }
    .sair:hover { text-decoration: none; }
  `,
})
export class Sala {
  readonly id = input<string>('');
  protected readonly store = inject(Store);
  protected readonly mic = signal(true);
  protected readonly camera = signal(true);
  protected readonly sessao = computed(() => this.store.sessao(this.id()));
}
