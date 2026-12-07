import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Store } from '../../data/store';
import { Band } from '../../shared/band';
import { DiaMesPipe, IniciaisPipe } from '../../shared/pipes';

@Component({
  selector: 'app-pacientes',
  imports: [Band, RouterLink, IniciaisPipe, DiaMesPipe],
  template: `
    <app-band titulo="Pacientes" [subtitulo]="store.pacientes().length + ' em acompanhamento'" />
    <main class="content">
      <div class="card">
        <input class="input" placeholder="Buscar paciente" [value]="busca()" (input)="busca.set($any($event.target).value)" />
        @for (p of filtrados(); track p.id) {
          <a class="list-row pac" [routerLink]="['/psicologa/pacientes', p.id]">
            <span class="initials" style="width: 42px; height: 42px">{{ p.nome | iniciais }}</span>
            <span class="grow">
              <span class="strong" style="display: block">{{ p.nome }}</span>
              <span class="muted small">Desde {{ p.desde | diaMes }} · {{ p.notas.length }} {{ p.notas.length === 1 ? 'registro' : 'registros' }}</span>
            </span>
            <span class="muted">&#8250;</span>
          </a>
        } @empty {
          <div class="empty">Nenhum paciente encontrado.</div>
        }
      </div>

      <h2 class="section-title">Novo paciente</h2>
      <div class="card row">
        <input class="input grow" placeholder="Nome completo" [value]="novo()" (input)="novo.set($any($event.target).value)" />
        <button type="button" class="btn small-btn" [disabled]="novo().trim().length < 3" (click)="adicionar()">Adicionar</button>
      </div>
    </main>
  `,
  styles: `.pac { color: var(--ink); text-decoration: none; } .pac:hover { text-decoration: none; background: var(--bg); }`,
})
export class Pacientes {
  protected readonly store = inject(Store);
  private readonly router = inject(Router);
  protected readonly busca = signal('');
  protected readonly novo = signal('');

  protected readonly filtrados = computed(() => {
    const q = this.busca().trim().toLowerCase();
    return this.store.pacientes().filter((p) => p.nome.toLowerCase().includes(q));
  });

  protected adicionar(): void {
    const id = this.store.adicionarPaciente(this.novo().trim());
    this.novo.set('');
    this.router.navigate(['/psicologa/pacientes', id]);
  }
}
