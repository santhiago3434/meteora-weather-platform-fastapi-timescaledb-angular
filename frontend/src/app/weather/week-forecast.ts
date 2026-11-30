import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { WeatherIcon } from '../shared/weather-icon';
import { DayForecast } from './weather.model';

@Component({
  selector: 'app-week-forecast',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [WeatherIcon],
  styles: `
    .day { cursor: pointer; transition: transform .12s ease; }
    .day:hover { transform: translateY(-2px); }
    .day:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  `,
  template: `
    <section class="card">
      <div class="card-h"><span class="eyebrow">Previsão</span><h2>{{ title() }}</h2></div>
      <div class="week">
        @for (d of days(); track d.dow + (d.date ?? '')) {
          <div class="day" [class.today]="d.today" role="button" tabindex="0"
               (click)="dayClick.emit(d)" (keydown.enter)="dayClick.emit(d)"
               [attr.aria-label]="'Ver detalhe de ' + d.dow + ' ' + (d.date ?? '')">
            <div class="dow">{{ d.dow }}</div>
            @if (d.date) { <div class="date">{{ d.date }}</div> }
            <app-weather-icon [kind]="d.kind" [size]="40" />
            <div class="hi">{{ d.hi }}°</div>
            <div class="lo">{{ d.lo }}°</div>
            <div class="pop">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2s7 8 7 13a7 7 0 1 1-14 0c0-5 7-13 7-13z" /></svg>
              {{ d.pop }}%
            </div>
          </div>
        }
      </div>
    </section>
  `,
})
export class WeekForecast {
  days = input.required<DayForecast[]>();
  title = input('Previsão');
  dayClick = output<DayForecast>();
}
