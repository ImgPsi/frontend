import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '../../data/store';
import { todayIso } from '../../data/util';
import { Bell, Notificacao } from '../../shared/bell';
import { Icon } from '../../shared/icon';
import { BrlPipe, DataCurtaPipe, IniciaisPipe } from '../../shared/pipes';

@Component({
  selector: 'app-painel',
  imports: [Bell, Icon, BrlPipe, DataCurtaPipe, IniciaisPipe],
  templateUrl: './painel.html',
  styleUrl: './painel.css',
})
export class Painel {
  protected readonly store = inject(Store);
  private readonly router = inject(Router);
  protected readonly hoje = todayIso();

  protected readonly primeiroNome = computed(() => this.store.site().nomeExibicao.split(' ')[0]);
  protected readonly saudacao = (() => {
    const h = new Date().getHours();
    return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  })();

  protected readonly sessoesHoje = computed(() => this.store.proximasSessoes().filter((s) => s.data === this.hoje));
  protected readonly proximas = computed(() => this.store.proximasSessoes().slice(0, 4));

  protected readonly faturamentoMes = computed(() => {
    const mes = this.hoje.slice(0, 7);
    return this.store
      .sessoes()
      .filter((s) => s.pago && s.status !== 'cancelada' && s.data.startsWith(mes))
      .reduce((t, s) => t + s.valor, 0);
  });
  protected readonly sessoesMes = computed(() => {
    const mes = this.hoje.slice(0, 7);
    return this.store.sessoes().filter((s) => s.data.startsWith(mes) && s.status !== 'cancelada').length;
  });
  protected readonly canceladasMes = computed(() => {
    const mes = this.hoje.slice(0, 7);
    return this.store.sessoes().filter((s) => s.data.startsWith(mes) && s.status === 'cancelada').length;
  });

  protected readonly notificacoes = computed<Notificacao[]>(() => {
    const n: Notificacao[] = [];
    const pend = this.store.recibosPendentes().length;
    if (pend) {
      n.push({
        tipo: 'alert',
        titulo: `${pend} ${pend === 1 ? 'recibo aguardando' : 'recibos aguardando'} transmissão`,
        texto: 'Receita Saúde · confirme no app oficial',
        link: '/psicologa/fiscal',
      });
    }
    for (const s of this.sessoesHoje().filter((x) => !x.pago)) {
      n.push({
        tipo: 'alert',
        titulo: `${this.nome(s.pacienteId)} ainda não pagou`,
        texto: `Sessão de hoje às ${s.hora}`,
        link: '/psicologa/agenda',
      });
    }
    for (const p of this.store.pacientes().filter((x) => !x.ativo)) {
      n.push({
        tipo: 'info',
        titulo: `${p.nome.split(' ')[0]} ainda não ativou o acesso`,
        texto: 'Reenvie o link de convite',
        link: `/psicologa/pacientes/${p.id}`,
      });
    }
    if (!this.store.site().publicado) {
      n.push({ tipo: 'info', titulo: 'Seu blog está em rascunho', texto: 'Publique em "Meu site"', link: '/psicologa/meu-site' });
    }
    return n;
  });

  protected nome(pacienteId: string): string {
    return this.store.paciente(pacienteId)?.nome ?? 'Paciente';
  }

  protected ir(...rota: string[]): void {
    this.router.navigate(rota);
  }
}
