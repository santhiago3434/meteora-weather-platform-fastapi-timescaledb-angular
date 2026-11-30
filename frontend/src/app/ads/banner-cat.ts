import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Banner CAT (house ad) — carrossel de 4 slides que deslizam de lado:
 *   1) campo + frase 1   2) lavoura + frase 2   3) trator   4) logo CAT com zoom.
 * Tailwind CSS v4 puro; animações vêm do @theme no styles.css.
 */
@Component({
  selector: 'app-banner-cat',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="relative block w-full overflow-hidden rounded-2xl border border-white/10
              bg-black text-white no-underline shadow-[0_10px_26px_rgba(0,0,0,.45)]
              transition-transform duration-150 ease-out hover:-translate-y-0.5 motion-reduce:hover:translate-y-0"
       href="https://www.cat.com/pt_BR.html" target="_blank" rel="noopener"
       aria-label="Publicidade CAT — clique e saiba mais">
      <span class="absolute left-2 top-2 z-10 rounded-full bg-black/50 px-[7px] py-0.5
                   text-[10px] uppercase tracking-wider">Publicidade</span>
 
      <!-- Carrossel de 4 imagens -->
      <div class="h-[210px] w-full overflow-hidden">
        <div class="flex h-full w-full animate-carousel-4 hover:[animation-play-state:paused]
                    motion-reduce:animate-none">
          <!-- 1: campo + frase 1 -->
          <div class="relative h-full w-full shrink-0">
            <img class="h-full w-full object-cover" src="/ads/cat-campo.png"
                 alt="Máquina agrícola no campo" loading="lazy" />
            <div class="absolute inset-0 bg-linear-to-t from-black via-black/25 to-transparent"></div>
            <p class="absolute inset-x-0 bottom-0 p-3 text-left [font-family:var(--font-display)]
                      text-[16px] font-extrabold leading-tight">
              Estrutura agropecuária <span class="text-[#ffc72c]">sob medida</span> para o seu negócio.
            </p>
          </div>
          <!-- 2: lavoura + frase 2 -->
          <div class="relative h-full w-full shrink-0">
            <img class="h-full w-full object-cover" src="/ads/PROPAGANDA-AGRO.jpg"
                 alt="Pulverizador na lavoura ao entardecer" loading="lazy" />
            <div class="absolute inset-0 bg-linear-to-t from-black via-black/25 to-transparent"></div>
            <p class="absolute inset-x-0 bottom-0 p-3 text-left [font-family:var(--font-display)]
                      text-[16px] font-extrabold leading-tight">
              Máquinas com <span class="text-[#ffc72c]">automação e personalização</span> para a sua produção.
            </p>
          </div>
          <!-- 3: trator -->
          <div class="h-full w-full shrink-0">
            <img class="h-full w-full object-cover" src="/ads/cat-trator.png"
                 alt="Trator no campo ao pôr do sol" loading="lazy" />
          </div>
          <!-- 4: logo CAT em tela cheia (grande, sem moldura) + zoom -->
          <div class="h-full w-full shrink-0 overflow-hidden">
            <img class="h-full w-full object-cover animate-zoom-suave motion-reduce:animate-none"
                 src="/ads/cat-logo.png" alt="CAT — Caterpillar" loading="lazy" />
          </div>
          <!-- 5 = cópia do slide 1 (fecha o loop) -->
          <div class="relative h-full w-full shrink-0" aria-hidden="true">
            <img class="h-full w-full object-cover" src="/ads/cat-campo.png" alt="" />
            <div class="absolute inset-0 bg-linear-to-t from-black via-black/25 to-transparent"></div>
            <p class="absolute inset-x-0 bottom-0 p-3 text-left [font-family:var(--font-display)]
                      text-[16px] font-extrabold leading-tight">
              Estrutura agropecuária <span class="text-[#ffc72c]">sob medida</span> para o seu negócio.
            </p>
          </div>
        </div>
      </div>
 
      <div class="px-4 pb-5 pt-3.5 text-center">
        <span class="inline-block animate-acesse rounded-full border-2 border-white bg-[#ffc72c]
                     px-[22px] py-2.5 text-sm font-extrabold tracking-wider text-black
                     motion-reduce:animate-none">CLIQUE E SAIBA MAIS</span>
      </div>
    </a>
  `,
})
export class BannerCat { }