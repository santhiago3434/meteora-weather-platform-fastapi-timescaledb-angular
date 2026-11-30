import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { WeatherService } from '../weather/weather.service';

/** Seção Índice UV — lê o valor real do clima atual e classifica com recomendação. */
@Component({
  selector: 'app-uv',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host { display: flex; flex-direction: column; gap: 18px; }
    .scale { height: 12px; border-radius: 6px; margin: 14px 0 6px; position: relative;
      background: linear-gradient(90deg, var(--good), var(--warn) 55%, var(--crit)); }
    .scale .mark { position: absolute; top: -4px; width: 4px; height: 20px; border-radius: 2px; background: var(--ink); }
    .ticks { display: flex; justify-content: space-between; font-size: 11px; color: var(--ink-3); font-variant-numeric: tabular-nums; }
  `,
  template: `
    <section class="card detail">
      <div class="card-h" style="padding:0 0 8px"><span class="eyebrow">Índice UV</span><h2>Radiação ultravioleta</h2></div>
      <div class="big" [style.color]="cat().color">{{ uv() }}</div>
      <div style="font-weight:600; margin-top:2px" [style.color]="cat().color">{{ cat().label }}</div>
      <p>{{ cat().advice }}</p>
      <div class="scale"><div class="mark" [style.left.%]="markPct()"></div></div>
      <div class="ticks"><span>0 Baixo</span><span>6 Alto</span><span>11+ Extremo</span></div>
    </section>
  `,
})
export class Uv {
  private readonly ws = inject(WeatherService);

  protected readonly uv = computed(() => {
    const raw = this.ws.current()?.uv;
    const n = raw ? parseInt(raw, 10) : NaN;
    return Number.isNaN(n) ? 0 : n;
  });

  protected readonly markPct = computed(() => Math.min(100, (this.uv() / 12) * 100));

  protected readonly cat = computed(() => {
    const v = this.uv();
    if (v <= 2) return { label: 'Baixo', color: 'var(--good)', advice: 'Risco mínimo. Pode aproveitar o sol tranquilamente.' };
    if (v <= 5) return { label: 'Moderado', color: 'var(--warn)', advice: 'Use protetor solar e óculos escuros; procure sombra por volta do meio-dia.' };
    if (v <= 7) return { label: 'Alto', color: 'var(--warn)', advice: 'Protetor FPS 30+, chapéu e sombra entre 10h e 16h.' };
    if (v <= 10) return { label: 'Muito alto', color: 'var(--crit)', advice: 'Exposição perigosa: evite o sol no meio do dia e reforce a proteção.' };
    return { label: 'Extremo', color: 'var(--crit)', advice: 'Risco extremo. Evite ao máximo a exposição direta ao sol.' };
  });
}
