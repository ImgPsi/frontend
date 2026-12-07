import { Component, computed, input, output, signal } from '@angular/core';
import { isoDate, mesAno, today } from '../data/util';

interface Dia {
  iso: string;
  numero: number;
  doMes: boolean;
  passado: boolean;
  hoje: boolean;
  livre: boolean;
}

/** Calendário mensal com ponto nos dias que têm horário livre. */
@Component({
  selector: 'app-calendar',
  template: `
    <div class="cal-head">
      <strong>{{ titulo() }}</strong>
      <span class="grow"></span>
      <button type="button" class="nav" (click)="mudarMes(-1)" [disabled]="!podeVoltar()" aria-label="Mês anterior">&#8249;</button>
      <button type="button" class="nav" (click)="mudarMes(1)" aria-label="Próximo mês">&#8250;</button>
    </div>
    <div class="grid sem">
      @for (d of semana; track $index) {
        <span>{{ d }}</span>
      }
    </div>
    <div class="grid">
      @for (d of dias(); track d.iso) {
        <button
          type="button"
          class="dia"
          [class.fora]="!d.doMes"
          [class.hoje]="d.hoje"
          [class.sel]="d.iso === selecionado()"
          [class.livre]="d.livre"
          [disabled]="!d.livre"
          (click)="escolher.emit(d.iso)"
        >
          {{ d.numero }}
        </button>
      }
    </div>
    <div class="legenda">
      <span><i class="pt"></i> tem horário livre</span>
      <span><i class="anel"></i> hoje</span>
    </div>
  `,
  styles: `
    :host { display: block; }
    .cal-head { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
    .cal-head strong { font-family: var(--font-head); font-weight: 500; font-size: 16px; }
    .nav { width: 30px; height: 30px; border-radius: 50%; border: 0; background: var(--muted-bg); font-size: 18px; color: var(--ink); }
    .nav:disabled { opacity: .35; cursor: default; }
    .grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 2px; text-align: center; }
    .sem span { font-size: 11px; font-weight: 700; color: var(--ink-soft); padding: 4px 0 8px; }
    .dia {
      position: relative; height: 38px; width: 38px; margin: 0 auto; border-radius: 50%; border: 0; background: none;
      font-size: 14px; font-weight: 500; color: #B9B1C6;
    }
    .dia.livre { color: var(--ink); font-weight: 700; }
    .dia.livre::after {
      content: ''; position: absolute; left: 50%; bottom: 3px; width: 5px; height: 5px; margin-left: -2.5px;
      border-radius: 50%; background: var(--hilite);
    }
    .dia.livre:hover { background: var(--hilite-t); }
    .dia.hoje { box-shadow: inset 0 0 0 1.5px var(--hilite); }
    .dia.fora { visibility: hidden; }
    .dia.sel { background: var(--primary); color: #fff; }
    .dia.sel::after { background: #fff; }
    .dia:disabled { cursor: default; }
    .legenda { display: flex; gap: 16px; margin-top: 10px; font-size: 11.5px; color: var(--ink-soft); }
    .legenda i { display: inline-block; vertical-align: middle; margin-right: 4px; border-radius: 50%; }
    .pt { width: 6px; height: 6px; background: var(--hilite); }
    .anel { width: 10px; height: 10px; box-shadow: inset 0 0 0 1.5px var(--hilite); }
  `,
})
export class Calendar {
  /** Função que diz se um dia (YYYY-MM-DD) tem horário livre. */
  readonly temHorario = input.required<(iso: string) => boolean>();
  readonly selecionado = input<string | null>(null);
  readonly escolher = output<string>();

  protected readonly semana = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
  private readonly hoje = today();
  protected readonly mes = signal(new Date(this.hoje.getFullYear(), this.hoje.getMonth(), 1));

  protected readonly titulo = computed(() => mesAno(this.mes()));
  protected readonly podeVoltar = computed(() => {
    const m = this.mes();
    return m.getFullYear() > this.hoje.getFullYear() || m.getMonth() > this.hoje.getMonth();
  });

  protected readonly dias = computed<Dia[]>(() => {
    const inicio = this.mes();
    const hojeIso = isoDate(this.hoje);
    const primeiro = new Date(inicio.getFullYear(), inicio.getMonth(), 1 - inicio.getDay());
    const fim = new Date(inicio.getFullYear(), inicio.getMonth() + 1, 0);
    const total = Math.ceil((inicio.getDay() + fim.getDate()) / 7) * 7;
    const tem = this.temHorario();
    const out: Dia[] = [];
    for (let i = 0; i < total; i++) {
      const d = new Date(primeiro.getFullYear(), primeiro.getMonth(), primeiro.getDate() + i);
      const iso = isoDate(d);
      const doMes = d.getMonth() === inicio.getMonth();
      const passado = iso < hojeIso;
      out.push({ iso, numero: d.getDate(), doMes, passado, hoje: iso === hojeIso, livre: doMes && !passado && tem(iso) });
    }
    return out;
  });

  protected mudarMes(delta: number): void {
    const m = this.mes();
    this.mes.set(new Date(m.getFullYear(), m.getMonth() + delta, 1));
  }
}
