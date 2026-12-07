import { Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '../data/store';
import { formatBRL, parseDate } from '../data/util';
import { Icon } from './icon';
import { DataLongaPipe } from './pipes';
import { QrCode } from './qr-code';

/**
 * Simulação do documento fiscal para "Baixar PDF":
 * recibo do Receita Saúde (pessoa física) ou NFS-e no padrão nacional (pessoa jurídica).
 * Use "Imprimir / salvar PDF" do navegador para gerar o arquivo.
 */
@Component({
  selector: 'app-documento-fiscal',
  imports: [Icon, QrCode, DataLongaPipe],
  templateUrl: './documento-fiscal.html',
  styleUrl: './documento-fiscal.css',
})
export class DocumentoFiscal {
  readonly id = input<string>('');
  protected readonly store = inject(Store);
  private readonly router = inject(Router);

  protected readonly recibo = computed(() => {
    const r = this.store.recibos().find((x) => x.id === this.id());
    const l = this.store.login();
    if (r && l?.tipo === 'paciente' && r.pacienteId !== l.pacienteId) return undefined;
    return r;
  });
  protected readonly paciente = computed(() => {
    const r = this.recibo();
    return r ? this.store.paciente(r.pacienteId) : undefined;
  });
  protected readonly sessao = computed(() => {
    const r = this.recibo();
    return r ? this.store.sessao(r.sessaoId) : undefined;
  });
  protected readonly perfil = computed(() => this.store.perfil());

  /** Quem paga: o responsável, quando o paciente é menor de idade. */
  protected readonly pagador = computed(() => {
    const p = this.paciente();
    if (!p) return { nome: '', cpf: '' };
    return p.responsavelNome ? { nome: p.responsavelNome, cpf: p.responsavelCpf ?? '' } : { nome: p.nome, cpf: p.cpf };
  });

  protected readonly codigo = computed(() => {
    const r = this.recibo();
    if (!r) return '';
    const ano = r.data.slice(0, 4);
    return `RS-${ano}-${String(r.numero).padStart(6, '0')}-${r.id.slice(0, 4).toUpperCase()}`;
  });

  /** Chave de acesso fictícia com 50 dígitos (formato da NFS-e nacional). */
  protected readonly chave = computed(() => {
    const r = this.recibo();
    if (!r) return '';
    let h = 7;
    let out = '';
    for (const c of (r.id + r.data + r.numero).repeat(4)) {
      h = (h * 31 + c.charCodeAt(0)) % 1000003;
      out += String(h % 10);
      if (out.length >= 50) break;
    }
    return out.padEnd(50, '0').replace(/(\d{4})(?=\d)/g, '$1 ');
  });

  protected readonly competencia = computed(() => {
    const r = this.recibo();
    if (!r) return '';
    const d = parseDate(r.data);
    return `${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
  });

  protected readonly aliquota = 0.02;
  protected brl(v: number): string {
    return formatBRL(v);
  }

  protected dataBr(iso: string): string {
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y}`;
  }

  protected voltar(): void {
    this.router.navigateByUrl(this.store.login()?.tipo === 'paciente' ? '/paciente/recibos' : '/psicologa/fiscal');
  }

  protected imprimir(): void {
    window.print();
  }
}
