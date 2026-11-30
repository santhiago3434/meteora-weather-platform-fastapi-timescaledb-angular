import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { WeatherService } from './weather.service';

@Component({
  selector: 'app-temp-chart',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="card">
      <div class="card-h"><span class="eyebrow">Temperatura</span><h2>Próximas horas</h2><span class="spacer"></span></div>
      <div class="chart">
        @if (vm(); as v) {
          <svg viewBox="0 0 680 268" role="img" [attr.aria-label]="v.ariaLabel">
            <defs>
              <linearGradient id="meteora-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="var(--accent)" stop-opacity="0.34" />
                <stop offset="1" stop-color="var(--accent)" stop-opacity="0" />
              </linearGradient>
            </defs>
            <g stroke="var(--border)" stroke-width="1">
              @for (g of v.grid; track g.t) { <line x1="40" [attr.y1]="g.y" x2="656" [attr.y2]="g.y" /> }
            </g>
            <g fill="var(--ink-3)" font-size="11" font-family="var(--font-mono)" text-anchor="end">
              @for (g of v.grid; track g.t) { <text x="32" [attr.y]="g.y + 4">{{ g.t }}°</text> }
            </g>
            <path [attr.d]="v.area" fill="url(#meteora-fill)" />
            <polyline [attr.points]="v.polyline" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
            <circle [attr.cx]="v.peak.x" [attr.cy]="v.peak.y" r="4.5" fill="var(--accent)" />
            <circle [attr.cx]="v.peak.x" [attr.cy]="v.peak.y" r="8" fill="none" stroke="var(--accent)" stroke-width="1.5" opacity=".4" />
            <circle [attr.cx]="v.last.x" [attr.cy]="v.last.y" r="4.5" fill="var(--accent)" />
            <text [attr.x]="v.peak.x" [attr.y]="v.peak.y - 12" fill="var(--ink)" font-size="12.5" font-weight="700" font-family="var(--font-mono)" text-anchor="middle">{{ v.peak.temp }}°</text>
            <g fill="var(--ink-3)" font-size="11" font-family="var(--font-mono)" text-anchor="middle">
              @for (p of v.pts; track p.hour) { <text [attr.x]="p.x" y="252">{{ p.hour }}</text> }
            </g>
          </svg>
        } @else {
          <p class="eyebrow" style="padding: 16px">Carregando…</p>
        }
      </div>
    </section>
  `,
})
export class TempChart {
  private readonly ws = inject(WeatherService);

  private readonly X0 = 40;
  private readonly X1 = 656;
  private readonly Y0 = 24;
  private readonly Y1 = 230;

  protected readonly vm = computed(() => {
    const data = this.ws.hours();
    if (data.length < 2) return null;

    const temps = data.map((h) => h.temp);
    const tmin = Math.min(...temps) - 2;
    const tmax = Math.max(...temps) + 2;
    const y = (t: number) => this.Y1 - ((t - tmin) / (tmax - tmin || 1)) * (this.Y1 - this.Y0);

    const pts = data.map((h, i) => ({
      ...h,
      x: this.X0 + (i * (this.X1 - this.X0)) / (data.length - 1),
      y: y(h.temp),
    }));

    const polyline = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const area = `M ${pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L ')} L ${this.X1} ${this.Y1} L ${this.X0} ${this.Y1} Z`;

    // 3 linhas de grade em temperaturas "redondas" dentro da faixa.
    const grid: { t: number; y: number }[] = [];
    const lo = Math.ceil(tmin / 2) * 2;
    for (let t = lo; t <= tmax && grid.length < 4; t += Math.max(2, Math.round((tmax - tmin) / 6))) {
      grid.push({ t, y: y(t) });
    }

    const peak = pts.reduce((a, b) => (b.temp > a.temp ? b : a), pts[0]);
    return {
      pts,
      polyline,
      area,
      grid,
      peak,
      last: pts[pts.length - 1],
      ariaLabel: `Temperatura ao longo das próximas horas, pico de ${peak.temp}° às ${peak.hour}`,
    };
  });
}
