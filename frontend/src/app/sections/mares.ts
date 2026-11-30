import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { WeatherService } from '../weather/weather.service';

/** Seção Marés — tábua real do dia (Open-Meteo Marine). Só cidades costeiras têm dados. */
@Component({
  selector: 'app-mares',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host { display: flex; flex-direction: column; gap: 18px; }
    .tides { list-style: none; margin: 6px 0 0; padding: 0; }
    .tide { display: grid; grid-template-columns: 40px 1fr auto; align-items: center; gap: 12px;
      padding: 12px 4px; border-top: 1px solid var(--border); }
    .tide:first-child { border-top: none; }
    .arrow { width: 34px; height: 34px; border-radius: 10px; display: grid; place-items: center; }
    .arrow.alta { background: color-mix(in srgb, var(--rain) 18%, transparent); color: var(--rain); }
    .arrow.baixa { background: color-mix(in srgb, var(--ink-3) 20%, transparent); color: var(--ink-2); }
    .t-when { font-family: var(--font-mono); font-size: 15px; color: var(--ink); }
    .t-kind { font-size: 12px; color: var(--ink-3); text-transform: uppercase; letter-spacing: .04em; }
    .t-h { font-family: var(--font-mono); font-weight: 700; color: var(--ink); }
    .notcoast { text-align: center; padding: 22px 10px; }
    .notcoast .em { font-size: 34px; }
    .notcoast p { margin: 8px 0 0; }
    .notcoast .hint { color: var(--ink-3); font-size: 13px; }
  `,
  template: `
    <section class="card detail">
      <div class="card-h" style="padding:0 0 8px"><span class="eyebrow">Marés</span><h2>{{ ws.location() }}</h2></div>

      @if (ws.tides().length) {
        <ul class="tides">
          @for (t of ws.tides(); track t.hora) {
            <li class="tide">
              <span class="arrow" [class.alta]="t.tipo === 'alta'" [class.baixa]="t.tipo === 'baixa'">
                @if (t.tipo === 'alta') {
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6" /></svg>
                } @else {
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M6 13l6 6 6-6" /></svg>
                }
              </span>
              <span><span class="t-when">{{ t.hora }}</span> · <span class="t-kind">{{ t.tipo === 'alta' ? 'Preia-mar' : 'Baixa-mar' }}</span></span>
              <span class="t-h">{{ t.altura }}</span>
            </li>
          }
        </ul>
        <p style="margin-top:12px">Ciclo semidiurno: cerca de 2 preia-mares e 2 baixa-mares por dia. Fonte: Open-Meteo Marine.</p>
      } @else {
        <div class="notcoast">
          <div class="em">🌊</div>
          <p><b>{{ ws.location() }}</b> — sem tábua de marés no momento.</p>
          <p class="hint">Cidades do litoral costumam ter dados; pontos de interior (ou fora da cobertura do modelo marinho) voltam vazios.</p>
        </div>
      }
    </section>
  `,
})
export class Mares {
  protected readonly ws = inject(WeatherService);
}
