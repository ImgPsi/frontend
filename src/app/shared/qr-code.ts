import { Component, computed, input } from '@angular/core';

/** QR Code ilustrativo (não é um Pix real): desenha um padrão estável a partir de uma semente. */
@Component({
  selector: 'app-qr-code',
  template: `
    <svg [attr.viewBox]="'0 0 ' + n + ' ' + n" width="100%" height="100%" shape-rendering="crispEdges" role="img" aria-label="QR Code Pix de demonstração">
      <rect [attr.width]="n" [attr.height]="n" fill="#fff" />
      @for (c of celulas(); track $index) {
        <svg:rect [attr.x]="c[0]" [attr.y]="c[1]" width="1" height="1" fill="#21182B" />
      }
    </svg>
  `,
  styles: `:host { display: block; }`,
})
export class QrCode {
  readonly semente = input<string>('imgpsi');
  protected readonly n = 25;

  protected readonly celulas = computed(() => {
    const n = this.n;
    let h = 2166136261;
    for (const ch of this.semente()) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
    const rand = () => {
      h ^= h << 13; h >>>= 0;
      h ^= h >>> 17;
      h ^= h << 5; h >>>= 0;
      return h / 4294967296;
    };
    const g: boolean[][] = Array.from({ length: n }, () => Array.from({ length: n }, () => rand() < 0.48));
    const finder = (r0: number, c0: number) => {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const rr = r0 + r;
          const cc = c0 + c;
          if (rr < 0 || cc < 0 || rr >= n || cc >= n) continue;
          const borda = r === 0 || r === 6 || c === 0 || c === 6;
          const miolo = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          g[rr][cc] = r >= 0 && r <= 6 && c >= 0 && c <= 6 && (borda || miolo);
        }
      }
    };
    finder(0, 0);
    finder(0, n - 7);
    finder(n - 7, 0);
    // espaço central para a marca
    for (let r = 10; r <= 14; r++) for (let c = 10; c <= 14; c++) g[r][c] = false;
    const out: [number, number][] = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (g[r][c]) out.push([c, r]);
    return out;
  });
}
