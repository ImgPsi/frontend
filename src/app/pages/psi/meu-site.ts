import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FonteTitulos, ModeloBlog, Post, SiteConfig } from '../../data/models';
import { Store } from '../../data/store';
import { Toast } from '../../data/toast';
import { lerImagem } from '../../data/imagem';
import { Band } from '../../shared/band';
import { BlogView } from '../../shared/blog-view';
import { Icon } from '../../shared/icon';
import { DiaMesPipe } from '../../shared/pipes';

type Aba = 'aparencia' | 'textos' | 'posts';
type CampoTexto = 'nomeExibicao' | 'cidade' | 'fraseLinha1' | 'fraseLinha2' | 'sobre' | 'abordagemTitulo' | 'abordagemTexto';

interface Rascunho {
  id?: string;
  titulo: string;
  resumo: string;
  texto: string;
  imagens: string[];
}

@Component({
  selector: 'app-meu-site',
  imports: [Band, BlogView, Icon, DiaMesPipe],
  templateUrl: './meu-site.html',
  styleUrl: './meu-site.css',
})
export class MeuSite {
  protected readonly store = inject(Store);
  private readonly toast = inject(Toast);
  private readonly router = inject(Router);

  protected readonly aba = signal<Aba>('aparencia');
  /** Post aberto no editor (novo ou existente). */
  protected readonly rascunho = signal<Rascunho | null>(null);
  protected readonly carregandoImg = signal(false);

  protected readonly cores = ['#7C3AED', '#0F766E', '#BE185D', '#B45309', '#1D4ED8', '#21182B'];
  protected readonly fontes: { id: FonteTitulos; nome: string; familia: string; peso: number }[] = [
    { id: 'serifada', nome: 'Serifada', familia: "'Crimson Text', serif", peso: 700 },
    { id: 'moderna', nome: 'Moderna', familia: "'Poppins', sans-serif", peso: 600 },
    { id: 'leve', nome: 'Leve', familia: "'Inter', sans-serif", peso: 300 },
  ];
  protected readonly modelos: { id: ModeloBlog; nome: string; desc: string }[] = [
    { id: 'sereno', nome: 'Sereno', desc: 'Bloco de cor com retrato ao lado' },
    { id: 'aurora', nome: 'Aurora', desc: 'Foto inteira na capa, texto centralizado' },
  ];

  protected readonly rascunhoOk = computed(() => {
    const r = this.rascunho();
    return !!r && r.titulo.trim().length > 2 && r.texto.trim().length > 10;
  });

  protected set<K extends keyof SiteConfig>(campo: K, valor: SiteConfig[K]): void {
    const parcial: Partial<SiteConfig> = {};
    parcial[campo] = valor;
    this.store.atualizarSite(parcial);
  }

  protected texto(campo: CampoTexto, valor: string): void {
    this.set(campo, valor);
  }

  protected especialidades(valor: string): void {
    this.set('especialidades', valor.split(',').map((s) => s.trim()).filter((s) => s.length > 0));
  }

  protected alternarPublicado(): void {
    const novo = !this.store.site().publicado;
    this.set('publicado', novo);
    this.toast.show(novo ? 'Blog publicado!' : 'Blog voltou para rascunho.');
  }

  protected verBlog(): void {
    this.router.navigate(['/site', this.store.site().slug]);
  }

  protected irConfig(): void {
    this.router.navigateByUrl('/psicologa/config');
  }

  // ---------- posts ----------
  protected novoPost(): void {
    this.rascunho.set({ titulo: '', resumo: '', texto: '', imagens: [] });
  }

  protected editarPost(p: Post): void {
    this.rascunho.set({ id: p.id, titulo: p.titulo, resumo: p.resumo, texto: p.texto, imagens: [...p.imagens] });
  }

  protected verPost(p: Post): void {
    this.router.navigate(['/site', this.store.site().slug, 'post', p.id]);
  }

  protected campoPost(campo: 'titulo' | 'resumo' | 'texto', valor: string): void {
    this.rascunho.update((r) => {
      if (!r) return r;
      if (campo === 'titulo') return { ...r, titulo: valor };
      if (campo === 'resumo') return { ...r, resumo: valor };
      return { ...r, texto: valor };
    });
  }

  protected async adicionarImagens(ev: Event): Promise<void> {
    const input = ev.target as HTMLInputElement;
    const arquivos = Array.from(input.files ?? []).slice(0, 6);
    if (!arquivos.length) return;
    this.carregandoImg.set(true);
    try {
      const novas = await Promise.all(arquivos.map((a) => lerImagem(a, 1000)));
      this.rascunho.update((r) => (r ? { ...r, imagens: [...r.imagens, ...novas].slice(0, 6) } : r));
    } finally {
      this.carregandoImg.set(false);
      input.value = '';
    }
  }

  protected removerImagem(i: number): void {
    this.rascunho.update((r) => (r ? { ...r, imagens: r.imagens.filter((_, j) => j !== i) } : r));
  }

  protected publicarPost(): void {
    const r = this.rascunho();
    if (!r || !this.rascunhoOk()) return;
    const resumo = r.resumo.trim() || r.texto.trim().slice(0, 120);
    this.store.salvarPost({ id: r.id, titulo: r.titulo.trim(), resumo, texto: r.texto, imagens: r.imagens });
    this.rascunho.set(null);
    this.toast.show(r.id ? 'Post atualizado.' : 'Post publicado no seu blog!');
  }

  protected excluirPost(): void {
    const r = this.rascunho();
    if (!r?.id) return;
    this.store.removerPost(r.id);
    this.rascunho.set(null);
    this.toast.show('Post excluído.');
  }
}
