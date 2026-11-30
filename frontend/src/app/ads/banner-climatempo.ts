
import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Banner Climatempo (house ad) — carrossel de 2 slides que deslizam de lado:
 *   1) foto + frase   2) logo "pura" com zoom suave.
 * Tailwind CSS v4 puro; animações vêm do @theme no styles.css.
 */
@Component({
  selector: 'app-banner-climatempo',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="relative block w-full overflow-hidden rounded-2xl border border-[#0a2f66]
              bg-linear-to-b from-[#0b63c4] to-[#072c60] text-white no-underline
              shadow-[0_10px_26px_rgba(0,0,0,.35)] transition-transform duration-150 ease-out
              hover:-translate-y-0.5 motion-reduce:hover:translate-y-0"
       href="https://www.climatempo.com.br/" target="_blank" rel="noopener"
       aria-label="Publicidade Climatempo — acesse o site">
      <span class="absolute left-2 top-2 z-10 rounded-full bg-black/40 px-[7px] py-0.5
                   text-[10px] uppercase tracking-wider">Publicidade</span>
 
      <!-- Carrossel (desliza sozinho; pausa ao passar o mouse) -->
      <div class="h-[210px] w-full overflow-hidden">
        <div class="flex h-full w-full animate-carousel-2 hover:[animation-play-state:paused]
                    motion-reduce:animate-none">
          <!-- slide 1: foto + frase -->
          <div class="relative h-full w-full shrink-0">
            <img class="h-full w-full object-cover object-[50%_18%]"
                 src="/ads/climatempo-moca.png" alt="Mulher com guarda-chuva sob a chuva" loading="lazy" />
            <div class="absolute inset-0 bg-linear-to-t from-black/85 via-black/10 to-transparent"></div>
            <p class="absolute inset-x-0 bottom-0 p-3 text-left [font-family:var(--font-display)]
                      text-base font-extrabold leading-tight">
              Vai chover? <span class="text-[#ffd34d]">Chega de sair de casa desprevenido.</span>
            </p>
          </div>
          <!-- slide 2: logo em tela cheia (grande, sem moldura) + zoom -->
          <div class="h-full w-full shrink-0 overflow-hidden">
            <img class="h-full w-full object-cover animate-zoom-suave motion-reduce:animate-none"
                 src="/ads/climatempo-logo.png" alt="Climatempo" loading="lazy" />
          </div>
          <!-- slide 3 = cópia do slide 1 (fecha o loop) -->
          <div class="relative h-full w-full shrink-0" aria-hidden="true">
            <img class="h-full w-full object-cover object-[50%_18%]" src="/ads/climatempo-moca.png" alt="" />
            <div class="absolute inset-0 bg-linear-to-t from-black/85 via-black/10 to-transparent"></div>
            <p class="absolute inset-x-0 bottom-0 p-3 text-left [font-family:var(--font-display)]
                      text-base font-extrabold leading-tight">
              Vai chover? <span class="text-[#ffd34d]">Chega de sair de casa desprevenido.</span>
            </p>
          </div>
        </div>
      </div>
 
      <div class="px-[18px] pb-[22px] pt-4 text-center">
        <span class="inline-block animate-acesse rounded-full border-2 border-white bg-[#ff8a00]
                     px-[30px] py-2.5 text-sm font-extrabold tracking-wider text-white
                     motion-reduce:animate-none">ACESSE</span>
      </div>
    </a>
  `,
})
export class BannerClimatempo { }