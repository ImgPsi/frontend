import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FonteTitulos, ModeloBlog, Post, SiteConfig } from '../../data/models';
import { Store } from '../../data/store';
import { Toast } from '../../data/toast';
import { Band } from '../../shared/band';
import { BlogView } from '../../shared/blog-view';

type Aba = 'aparencia' | 'textos' | 'posts' | 'valores';
type CampoTexto = 'nome' | 'crp' | 'cidade' | 'fraseLinha1' | 'fraseLinha2' | 'sobre' | 'abordagemTitulo' | 'abordagemTexto';

@Component({
  selector: 'app-meu-site',
  imports: [Band, BlogView, RouterLink],
  templateUrl: './meu-site.html',
  styleUrl: './meu-site.css',
})
export class MeuSite {
  protected readonly store = inject(Store);
  private readonly toast = inject(Toast);

  protected readonly aba = signal<Aba>('aparencia');
  protected readonly postAberto = signal<string | null>(null);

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

  protected set<K extends keyof SiteConfig>(campo: K, valor: SiteConfig[K]): void {
    const parcial: Partial<SiteConfig> = {};
    parcial[campo] = valor;
    this.store.atualizarSite(parcial);
  }

  protected texto(campo: CampoTexto, valor: string): void {
    this.set(campo, valor);
  }

  protected numero(campo: 'valorSessao' | 'valorPacote' | 'duracao', valor: string): void {
    if (!valor.trim()) return;
    const n = Number(valor.replace(',', '.'));
    if (!Number.isNaN(n) && n >= 0) this.set(campo, n);
  }

  protected especialidades(valor: string): void {
    this.set(
      'especialidades',
      valor.split(',').map((s) => s.trim()).filter((s) => s.length > 0),
    );
  }

  protected alternarPublicado(): void {
    const novo = !this.store.site().publicado;
    this.set('publicado', novo);
    this.toast.show(novo ? 'Blog publicado!' : 'Blog voltou para rascunho.');
  }

  protected novoPost(): void {
    const id = this.store.adicionarPost();
    this.postAberto.set(id);
  }

  protected editarPost(id: string, campo: 'titulo' | 'resumo' | 'texto', valor: string): void {
    const parcial: Partial<Post> =
      campo === 'titulo'
        ? { titulo: valor }
        : campo === 'resumo'
          ? { resumo: valor }
          : { texto: valor, minutos: Math.max(1, Math.round(valor.split(/\s+/).length / 180)) };
    this.store.atualizarPost(id, parcial);
  }

  protected removerPost(id: string): void {
    this.store.removerPost(id);
    this.toast.show('Post removido.');
  }

  /** Lê a imagem, reduz para no máximo 900px e guarda como data URL (cabe no localStorage). */
  protected trocarFoto(ev: Event): void {
    const arquivo = (ev.target as HTMLInputElement).files?.[0];
    if (!arquivo) return;
    const leitor = new FileReader();
    leitor.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 900;
        const escala = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * escala);
        canvas.height = Math.round(img.height * escala);
        canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
        this.set('foto', canvas.toDataURL('image/jpeg', 0.82));
        this.toast.show('Foto atualizada.');
      };
      img.src = String(leitor.result);
    };
    leitor.readAsDataURL(arquivo);
  }

  protected fotoPadrao(): void {
    this.set('foto', 'isabela.jpg');
  }
}
