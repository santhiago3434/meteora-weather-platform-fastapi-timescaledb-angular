import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Banner de anúncio do INMET (house ad). Renderize com <app-banner-inmet />.
 * Estilo: Tailwind CSS v4 puro (classes utilitárias). Imagens em public/ads/.
 * Animação do botão: utilitário animate-acesse (definido no styles.css via @theme).
 */
@Component({
  selector: 'app-banner-inmet',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="relative block w-full overflow-hidden rounded-2xl border border-[#0b2765]
              bg-linear-to-b from-[#1748a8] to-[#0d2f7a] text-white no-underline
              shadow-[0_10px_26px_rgba(0,0,0,.35)] transition-transform duration-150 ease-out
              hover:-translate-y-0.5 motion-reduce:hover:translate-y-0"
       href="https://portal.inmet.gov.br/" target="_blank" rel="noopener"
       aria-label="Publicidade INMET — acesse o portal oficial">
      <span class="absolute left-2 top-2 z-10 rounded-full bg-black/35 px-[7px] py-0.5
                   text-[10px] uppercase tracking-wider">Publicidade</span>
      <img class="block h-[132px] w-full object-cover object-[18%_40%]"
           src="/ads/inmet-moca.jpg" alt="Previsão do INMET no celular" loading="lazy" />
      <div class="px-4 pb-[18px] pt-3.5 text-center">
        <img class="inline-block h-[70px] w-auto rounded-xl object-contain" src="/ads/inmet-logo.jpg" alt="INMET" />
        <p class="[font-family:var(--font-display)] my-2.5 text-[15px] font-bold leading-tight">
          Chega de imprevistos — tenha o <b class="text-[#ffd34d]">INMET</b> na palma da sua mão.
        </p>
        <span class="inline-block animate-acesse rounded-full border-2 border-white bg-[#e11d2a]
                     px-[26px] py-2.5 text-sm font-extrabold tracking-wider text-white
                     motion-reduce:animate-none">ACESSE</span>
      </div>
    </a>
  `,
})
export class BannerInmet { }