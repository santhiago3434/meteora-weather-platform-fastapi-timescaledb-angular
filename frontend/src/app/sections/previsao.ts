import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { WeatherIcon } from '../shared/weather-icon';
import { Alerts } from '../weather/alerts';
import { DayDetail } from '../weather/day-detail';
import { TempChart } from '../weather/temp-chart';
import { WeekForecast } from '../weather/week-forecast';
import { DayForecast } from '../weather/weather.model';
import { WeatherService } from '../weather/weather.service';

@Component({
  selector: 'app-previsao',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [WeatherIcon, Alerts, WeekForecast, TempChart, DayDetail],
  styles: `:host { display: flex; flex-direction: column; gap: 18px; }`,
  template: `
    <section class="card">
      @if (ws.current(); as c) {
        <div class="now">
          <app-weather-icon class="bigicon" [kind]="c.kind" [night]="!!c.night" [size]="104" />
          <div>
            <div class="temp">{{ c.temp }}<span>°C</span></div>
            <div class="cond">{{ c.cond }} · sensação <b>{{ c.feels }}°</b></div>
          </div>
          <div class="metrics">
            <div class="metric"><div class="k">Vento</div><div class="v">{{ c.wind }}</div></div>
            <div class="metric"><div class="k">Umidade</div><div class="v">{{ c.humidity }}</div></div>
            <div class="metric"><div class="k">Chuva</div><div class="v">{{ c.pop }}</div></div>
            <div class="metric"><div class="k">Índice UV</div><div class="v">{{ c.uv }}</div></div>
          </div>
        </div>
      } @else {
        <div style="padding: 22px" class="eyebrow">Carregando clima…</div>
      }
    </section>
 
    <app-alerts />
 
    @if (ws.forecast().length) {
      <app-week-forecast [days]="ws.forecast()" title="Próximos 15 dias" (dayClick)="selectedDay.set($event)" />
    }
 
    <app-temp-chart />
 
    <section class="tiles">
      @for (t of tiles; track t.label) {
        <div class="tile">
          <div class="k">{{ t.label }}</div>
          <div class="v">{{ t.value }}</div>
          <div class="s" [style.color]="'var(--' + t.tone + ')'">{{ t.note }}</div>
        </div>
      }
    </section>
 
    <app-day-detail [day]="selectedDay()" (close)="selectedDay.set(null)" />
  `,
})
export class Previsao {
  protected readonly ws = inject(WeatherService);
  protected readonly tiles = this.ws.tiles();
  protected readonly selectedDay = signal<DayForecast | null>(null);
}
