import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { WeatherService } from './weather.service';

/** Alertas severos — reativos: leem os avisos reais da cidade atual (ws.alerts()). */
@Component({
  selector: 'app-alerts',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .calm { display: flex; align-items: center; gap: 10px; color: var(--ink-2); font-size: 14px; }
    .calm .dot { width: 10px; height: 10px; border-radius: 50%; background: var(--good); flex: none; }
  `,
  template: `
    <section class="alerts">
      @for (a of ws.alerts(); track a.title) {
        <article class="alert" [class.warn]="a.severity === 'warn'" [class.crit]="a.severity === 'crit'">
          @if (a.severity === 'warn') {
            <svg class="ai" viewBox="0 0 40 40" fill="none" aria-hidden="true">
              <path d="M6 30h20a7 7 0 0 0 .5-13.98A10 10 0 0 0 4 20 6.5 6.5 0 0 0 5 30h1Z" fill="var(--ink-3)" />
              <path d="M20 22l-4 7h4l-3 7 9-11h-5l3-6z" fill="var(--warn)" />
            </svg>
          } @else {
            <svg class="ai" viewBox="0 0 40 40" fill="none" aria-hidden="true">
              <g stroke="var(--crit)" stroke-width="3" fill="none">
                <path d="M20 20c7-6 14-4 15 1-6-1-9 2-10 5" stroke-linecap="round" />
                <path d="M20 20c-7 6-14 4-15-1 6 1 9-2 10-5" stroke-linecap="round" />
              </g>
              <circle cx="20" cy="20" r="3.2" fill="var(--crit)" />
            </svg>
          }
          <div>
            <div class="sev">{{ a.kicker }}</div>
            <h3>{{ a.title }}</h3>
            <p>{{ a.text }}</p>
            <div class="when">{{ a.when }}</div>
          </div>
        </article>
      } @empty {
        <div class="calm">
          <span class="dot"></span>
          <span>Sem alertas severos para <b>{{ ws.location() }}</b> no momento.</span>
        </div>
      }
    </section>
  `,
})
export class Alerts {
  protected readonly ws = inject(WeatherService);
}
