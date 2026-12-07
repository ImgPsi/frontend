import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '../../data/store';
import { Band } from '../../shared/band';
import { DiaMesPipe, IniciaisPipe } from '../../shared/pipes';

@Component({
  selector: 'app-pacientes',
  imports: [Band, IniciaisPipe, DiaMesPipe],
  template: `
    <app-band titulo="Pacientes" [subtitulo]="store.pacientes().length + ' em acompanhamento'" voltarPara="/psicologa" />
    <main class="content">
      <div class="card">
        <input class="input" placeholder="Buscar paciente" [value]="busca()" (input)="busca.set($any($event.target).value)" />
      </div>
      <button type="button" class="btn block" style="margin-top: 12px" (click)="router.navigateByUrl('/psicologa/pacientes/novo')">+ Novo paciente</button>

      @for (p of filtrados(); track p.id) {
        <button type="button" class="card-btn" (click)="router.navigate(['/psicologa/pacientes', p.id])">
          <span class="initials" style="width: 42px; height: 42px">{{ p.nome | iniciais }}</span>
          <span class="grow">
            <span class="strong" style="display: block">{{ p.nome }}</span>
            <span class="muted small">Desde {{ p.desde | diaMes }} · {{ p.notas.length }} {{ p.notas.length === 1 ? 'registro' : 'registros' }}</span>
          </span>
          @if (!p.ativo) {
            <span class="badge alert">Convite pendente</span>
          }
          <span class="muted">&#8250;</span>
        </button>
      } @empty {
        <div class="card empty" style="margin-top: 10px">Nenhum paciente encontrado.</div>
      }
    </main>
  `,
})
export class Pacientes {
  protected readonly store = inject(Store);
  protected readonly router = inject(Router);
  protected readonly busca = signal('');

  protected readonly filtrados = computed(() => {
    const q = this.busca().trim().toLowerCase();
    return this.store.pacientes().filter((p) => p.nome.toLowerCase().includes(q));
  });
}
