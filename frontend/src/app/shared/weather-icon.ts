import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { WeatherKind } from '../weather/weather.model';

/** Ícone de clima reutilizável (SVG animado). As cores vêm dos tokens de tema. */
@Component({
  selector: 'app-weather-icon',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      @switch (disp()) {
        @case ('sol') {
          <circle class="sun" cx="20" cy="20" r="8" fill="var(--sun)" />
          <g class="rays" stroke="var(--sun)" stroke-width="2" stroke-linecap="round">
            <path d="M20 5v3M20 32v3M35 20h-3M8 20H5M30.6 9.4l-2.1 2.1M11.5 28.5l-2.1 2.1M30.6 30.6l-2.1-2.1M11.5 11.5 9.4 9.4" />
          </g>
        }
        @case ('lua') {
          <path class="moon" transform="translate(10 10) scale(0.83)"
                d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" fill="var(--sun)" />
        }
        @case ('luanuvem') {
          <path class="moon" transform="translate(20 3) scale(0.5)"
                d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" fill="var(--sun)" />
          <path class="cloud" d="M9 32h18a7 7 0 0 0 .5-13.98A10 10 0 0 0 6 22 6.5 6.5 0 0 0 7 32h2Z" fill="var(--accent)" />
        }
        @case ('nuvem') {
          <path class="cloud" d="M9 30h18a7 7 0 0 0 .5-13.98A10 10 0 0 0 6 20 6.5 6.5 0 0 0 7 30h2Z" fill="var(--ink-3)" />
        }
        @case ('solnuvem') {
          <circle cx="27" cy="14" r="6" fill="var(--sun)" />
          <g class="rays" stroke="var(--sun)" stroke-width="1.8" stroke-linecap="round">
            <path d="M27 3v2.5M27 20v-1M38 14h-2.5M18.5 14H17M34.8 6.2l-1.8 1.8M21 20l-1.8 1.8M34.8 21.8 33 20" />
          </g>
          <path class="cloud" d="M9 32h18a7 7 0 0 0 .5-13.98A10 10 0 0 0 6 22 6.5 6.5 0 0 0 7 32h2Z" fill="var(--accent)" />
        }
        @case ('chuva') {
          <path class="cloud" d="M9 28h18a7 7 0 0 0 .5-13.98A10 10 0 0 0 6 18 6.5 6.5 0 0 0 7 28h2Z" fill="var(--ink-3)" />
          <g class="rain" stroke="var(--rain)" stroke-width="2.4" stroke-linecap="round">
            <path d="M13 31l-1.5 3M20 31l-1.5 3M27 31l-1.5 3" />
          </g>
        }
        @case ('raio') {
          <path class="cloud" d="M9 27h18a7 7 0 0 0 .5-13.98A10 10 0 0 0 6 17 6.5 6.5 0 0 0 7 27h2Z" fill="var(--ink-3)" />
          <path class="bolt" d="M21 27l-5 6h4l-3 5 8-8h-4l3-3z" fill="var(--warn)" />
          <g class="rain" stroke="var(--rain)" stroke-width="2.4" stroke-linecap="round">
            <path d="M12 30l-1.5 3M29 30l-1.5 3" />
          </g>
        }
      }
    </svg>
  `,
  styles: `
    svg { overflow: visible; }
    .rays { transform-box: fill-box; transform-origin: center; animation: mi-spin 9s linear infinite; }
    .sun { transform-box: fill-box; transform-origin: center; animation: mi-pulse 3s ease-in-out infinite; }
    .moon { animation: mi-moon 4s ease-in-out infinite; }
    .cloud { transform-box: fill-box; transform-origin: center; animation: mi-float 4s ease-in-out infinite; }
    .rain { animation: mi-rain 1.1s ease-in infinite; }
    .bolt { transform-box: fill-box; transform-origin: center; animation: mi-bolt 3.4s ease-in-out infinite; }
 
    @keyframes mi-spin { to { transform: rotate(360deg); } }
    @keyframes mi-pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.08); } }
    @keyframes mi-moon { 0%, 100% { opacity: 1; } 50% { opacity: .82; } }
    @keyframes mi-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(1.6px); } }
    @keyframes mi-rain { 0% { transform: translateY(-2px); opacity: .35; } 60% { opacity: 1; } 100% { transform: translateY(3px); opacity: .2; } }
    /* raio: pisca e "treme" (translate) */
    @keyframes mi-bolt {
      0%, 40%, 56%, 100% { opacity: 1; transform: translate(0, 0); }
      44% { opacity: .25; transform: translate(0.9px, -0.6px); }
      48% { opacity: 1; transform: translate(-0.9px, 0.6px); }
      52% { opacity: .4; transform: translate(0.5px, 0.4px); }
    }
 
    @media (prefers-reduced-motion: reduce) {
      .rays, .sun, .cloud, .rain, .bolt, .moon { animation: none; }
    }
  `,
})
export class WeatherIcon {
  kind = input.required<WeatherKind>();
  night = input(false);
  size = input(40);

  /** À noite, 'sol' vira 'lua' e 'solnuvem' vira 'luanuvem'. O resto não muda. */
  protected readonly disp = computed<WeatherKind | 'lua' | 'luanuvem'>(() => {
    const k = this.kind();
    if (this.night()) {
      if (k === 'sol') return 'lua';
      if (k === 'solnuvem') return 'luanuvem';
    }
    return k;
  });
}