import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Um crédito de imagem: qual arquivo, o que é, em qual banner aparece e a fonte de onde veio. */
type Credito = {
  arquivo: string;
  descricao: string;
  banner: 'INMET' | 'Climatempo' | 'CAT';
  fonte: string;
};

/**
 * Seção Direitos Autorais — declara a origem/crédito das imagens e logotipos usados
 * nos anúncios, com a base legal (Lei 9.610/98 e Lei 9.279/96). Rota: /direitos.
 * Projeto de portfólio, sem fins lucrativos.
 */
@Component({
  selector: 'app-direitos-autorais',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host { display: flex; flex-direction: column; gap: 18px; }
    .lead { color: var(--ink-2); line-height: 1.6; margin: 6px 0 0; }
    .leis { display: grid; gap: 12px; grid-template-columns: 1fr 1fr; margin-top: 4px; }
    @media (max-width: 560px) { .leis { grid-template-columns: 1fr; } }
    .lei { border: 1px solid var(--border); border-radius: 12px; padding: 14px; background: var(--surface-2); }
    .lei .n { font-family: var(--font-mono); font-weight: 700; color: var(--accent); }
    .lei p { margin: 6px 0 0; font-size: 13px; color: var(--ink-2); line-height: 1.5; }
    .grp { margin-top: 6px; }
    .grp h3 { margin: 0 0 6px; font-size: 12px; text-transform: uppercase; letter-spacing: .06em; color: var(--ink-3); }
    .cred { list-style: none; margin: 0; padding: 0; }
    .cred li { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 12px;
      padding: 11px 4px; border-top: 1px solid var(--border); }
    .cred li:first-child { border-top: none; }
    .file { font-family: var(--font-mono); font-size: 13px; color: var(--ink); }
    .desc { font-size: 12px; color: var(--ink-3); }
    .src { font-size: 13px; color: var(--accent); text-decoration: none; white-space: nowrap; }
    .src:hover { text-decoration: underline; }
    .extra { margin: 0; padding-left: 18px; color: var(--ink-2); font-size: 13px; line-height: 1.7; }
    .extra a { color: var(--accent); text-decoration: none; word-break: break-all; }
    .extra a:hover { text-decoration: underline; }
    .aviso { border-left: 3px solid var(--accent); background: var(--surface-2);
      border-radius: 8px; padding: 12px 14px; color: var(--ink-2); font-size: 13px; line-height: 1.6; }
    .aviso b { color: var(--ink); }
  `,
  template: `
    <section class="card detail">
      <div class="card-h" style="padding:0 0 8px">
        <span class="eyebrow">Créditos &amp; Direitos</span>
        <h2>Direitos autorais — Projeto Meteora</h2>
      </div>
 
      <p class="lead">
        O <b>Meteora</b> é um projeto acadêmico/de portfólio, <b>sem fins lucrativos</b>. As imagens e logotipos
        exibidos nos anúncios pertencem aos seus respectivos autores e detentores de marca, e são usados aqui
        apenas para <b>fins de estudo e demonstração técnica</b>, sempre com indicação da fonte.
      </p>
 
      <div class="leis">
        <div class="lei">
          <span class="n">Lei nº 9.610/1998</span>
          <p>Lei de Direitos Autorais. O art. 46, III permite a citação de obras para fins de estudo,
             crítica ou demonstração, na medida justificada e <b>indicando a fonte e o autor</b>.</p>
        </div>
        <div class="lei">
          <span class="n">Lei nº 9.279/1996</span>
          <p>Lei da Propriedade Industrial. As marcas e logotipos (INMET, Climatempo, CAT/Caterpillar)
             são de propriedade de seus titulares; nenhuma associação ou patrocínio é sugerido.</p>
        </div>
      </div>
 
      <div class="grp">
        <h3>Imagens e logotipos utilizados</h3>
        <ul class="cred">
          @for (c of creditos; track c.arquivo) {
            <li>
              <span>
                <span class="file">{{ c.arquivo }}</span>
                <span class="desc"> · {{ c.banner }} — {{ c.descricao }}</span>
              </span>
              <a class="src" [href]="c.fonte" target="_blank" rel="noopener">ver fonte ↗</a>
            </li>
          }
        </ul>
      </div>
 
      <div class="grp">
        <h3>Outras fontes consultadas</h3>
        <ul class="extra">
          @for (f of fontesExtras; track f) {
            <li><a [href]="f" target="_blank" rel="noopener">{{ f }}</a></li>
          }
        </ul>
      </div>
 
      <p class="aviso">
        <b>Uso responsável.</b> Este conteúdo tem finalidade exclusivamente educacional e de portfólio.
        Caso algum detentor de direitos deseje a remoção ou a correção de um crédito, o material será
        prontamente ajustado. Para uso comercial ou publicação pública, é necessária autorização
        formal dos titulares dos direitos.
      </p>
    </section>
  `,
})
export class DireitosAutorais {
  /** Crédito de cada imagem/logo — edite aqui se mudar a fonte de alguma imagem. */
  protected readonly creditos: Credito[] = [
    {
      banner: 'INMET', arquivo: 'inmet-moca.jpg', descricao: 'Mulher apontando para a tela do celular',
      fonte: 'https://www.magnific.com/br/fotos-gratis/uma-loira-alegre-e-impressionada-explica-algo-como-apontando-a-tela-do-celular-falando-sobre_33059812.htm'
    },
    {
      banner: 'INMET', arquivo: 'inmet-logo.jpg', descricao: 'Logotipo do INMET',
      fonte: 'https://avisos.inmet.gov.br/'
    },
    {
      banner: 'Climatempo', arquivo: 'climatempo-moca.png', descricao: 'Pessoa com guarda-chuva sob a chuva',
      fonte: 'https://florenca.ind.br/producao-de-guarda-chuvas-personalizados-para-sua-empresa/'
    },
    {
      banner: 'Climatempo', arquivo: 'climatempo-logo.png', descricao: 'Logotipo da Climatempo',
      fonte: 'https://www.climatempo.com.br/'
    },
    {
      banner: 'CAT', arquivo: 'cat-campo.png', descricao: 'Máquina agrícola no campo (banco agro 4K)',
      fonte: 'https://www.magnific.com/br/fotos/agro-4k'
    },
    {
      banner: 'CAT', arquivo: 'cat-lavoura.png', descricao: 'Pulverização da lavoura de soja ao entardecer',
      fonte: 'https://www.paracaturural.com/erros-comuns-podem-comprometer-a-pulverizacao-da-lavoura-de-soja/'
    },
    {
      banner: 'CAT', arquivo: 'cat-trator.png', descricao: 'Trator CAT no campo',
      fonte: 'https://www.cat.com/pt_BR/articles/ci-articles/conheca-os-tratores-cat.html'
    },
    {
      banner: 'CAT', arquivo: 'cat-logo.png', descricao: 'Logotipo CAT (Caterpillar)',
      fonte: 'https://www.cat.com/pt_BR.html'
    },
  ];

  /** Links de apoio (galerias/perfis consultados) que não mapeiam para uma única imagem. */
  protected readonly fontesExtras: string[] = [
    'https://www.instagram.com/p/DcwUKkfKhTk/',
    'https://www.instagram.com/p/Dc09zb9iGLI/',
    'https://www.google.com/search?udm=2&q=LAVOURA',
  ];
}