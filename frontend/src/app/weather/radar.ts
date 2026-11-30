import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-radar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="card">
      <div class="card-h">
        <span class="eyebrow">Radar de furacão</span>
        <h2>Ciclone Íris — aproximação</h2>
        <span class="spacer"></span>
      </div>
      <div class="radar-wrap">
        <div class="radar" role="img" aria-label="Radar mostrando um ciclone a nordeste do centro">
          <div class="ring r1"></div><div class="ring r2"></div><div class="ring r3"></div><div class="ring r4"></div>
          <div class="cross h"></div><div class="cross v"></div>
          <div class="blob b2"></div><div class="blob b1"></div><div class="eye"></div>
          <div class="sweep"></div>
        </div>
        <div class="radar-legend">
          <div class="row"><span class="sw" style="background:var(--good)"></span> Chuva leve</div>
          <div class="row"><span class="sw" style="background:var(--warn)"></span> Chuva moderada</div>
          <div class="row"><span class="sw" style="background:var(--crit)"></span> Chuva forte / núcleo</div>
          <div class="radar-note">Olho do ciclone em vermelho. Varredura a cada 10 min.<br />Dados ilustrativos (mockup).</div>
        </div>
      </div>
    </section>
  `,
})
export class Radar {}
