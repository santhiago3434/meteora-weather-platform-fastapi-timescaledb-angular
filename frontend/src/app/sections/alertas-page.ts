import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Alerts } from '../weather/alerts';

@Component({
  selector: 'app-alertas-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Alerts],
  styles: `:host { display: flex; flex-direction: column; gap: 18px; }`,
  template: `
    <section class="card">
      <div class="card-h"><span class="eyebrow">Tempo severo</span><h2>Alertas ativos</h2></div>
      <div style="padding: 16px 16px 4px"><app-alerts /></div>
    </section>
  `,
})
export class AlertasPage {}
