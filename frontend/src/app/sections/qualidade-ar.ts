import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Seção-EXEMPLO de "detalhe". Use este arquivo como referência para
 * implementar as seções de exercício (uv.ts e mares.ts).
 */
@Component({
  selector: 'app-qualidade-ar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host { display: flex; flex-direction: column; gap: 18px; }
    .scale { height: 12px; border-radius: 6px; margin: 14px 0 6px;
      background: linear-gradient(90deg, var(--good), var(--warn) 55%, var(--crit)); position: relative; }
    .scale .mark { position: absolute; top: -4px; width: 4px; height: 20px; border-radius: 2px; background: var(--ink); }
    .ticks { display: flex; justify-content: space-between; font-size: 11px; color: var(--ink-3); font-variant-numeric: tabular-nums; }
  `,
  template: `
    <section class="card detail">
      <div class="card-h" style="padding:0 0 8px"><span class="eyebrow">Qualidade do ar</span><h2>Índice AQI</h2></div>
      <div class="big" style="color: var(--good)">42</div>
      <div style="font-weight:600; color: var(--good); margin-top:2px">Boa</div>
      <p>
        O AQI resume os principais poluentes num único número: quanto menor, melhor.
        Com <b>42 (Boa)</b>, o ar está ideal para atividades ao ar livre.
      </p>
      <div class="scale"><div class="mark" style="left: 21%"></div></div>
      <div class="ticks"><span>0 Boa</span><span>100 Moderada</span><span>200+ Ruim</span></div>
    </section>
  `,
})
export class QualidadeAr {}
