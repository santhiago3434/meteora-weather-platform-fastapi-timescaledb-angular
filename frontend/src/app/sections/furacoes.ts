import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Radar } from '../weather/radar';

@Component({
  selector: 'app-furacoes',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Radar],
  styles: `:host { display: flex; flex-direction: column; gap: 18px; }`,
  template: `
    <app-radar />
    <section class="card detail">
      <div class="card-h" style="padding:0 0 8px"><span class="eyebrow">Furacão · Categoria 2</span><h2>Ciclone "Íris"</h2></div>
      <p>
        Ventos sustentados de <b>165 km/h</b>, rajadas de 200 km/h. Trajetória a
        <b>320 km</b> da costa, deslocamento a 22 km/h para sudoeste. Alerta de
        ressaca e ventos costeiros nas próximas 24 h. <em>Dados ilustrativos.</em>
      </p>
    </section>
  `,
})
export class Furacoes {}
