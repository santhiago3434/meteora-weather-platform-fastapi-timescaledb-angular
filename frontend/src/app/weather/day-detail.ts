import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { WeatherIcon } from '../shared/weather-icon';
import { DayForecast } from './weather.model';
import { WeatherService } from './weather.service';

/**
 * Modal (dialog nativo) com o detalhe hora a hora de um dia.
 * Abre/fecha via signal `day`: quando vem um dia, showModal(); quando null, close().
 */
@Component({
  selector: 'app-day-detail',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [WeatherIcon],
  styles: `
    dialog { border: none; border-radius: 18px; padding: 0; width: min(560px, 92vw);
      background: var(--surface); color: var(--ink); box-shadow: 0 30px 80px rgba(0,0,0,.5); }
    dialog::backdrop { background: rgba(3, 8, 18, .55); backdrop-filter: blur(2px); }
    .head { display: flex; align-items: center; gap: 14px; padding: 18px 20px; border-bottom: 1px solid var(--border); }
    .ht { flex: 1; }
    .hdow { font-family: var(--font-display, inherit); font-weight: 700; font-size: 18px; text-transform: capitalize; }
    .hdate { color: var(--ink-3); font-weight: 500; font-size: 14px; }
    .hcond { color: var(--ink-2); font-size: 13px; margin-top: 2px; }
    .x { border: none; background: var(--surface-2); color: var(--ink-2); width: 32px; height: 32px;
      border-radius: 9px; cursor: pointer; font-size: 14px; }
    .x:hover { color: var(--ink); }
    .hours { display: flex; gap: 6px; overflow-x: auto; padding: 16px 20px 20px; scrollbar-width: thin; }
    .hr { flex: none; width: 62px; display: flex; flex-direction: column; align-items: center; gap: 5px;
      padding: 10px 4px; border-radius: 12px; background: var(--surface-2); }
    .hr.now { outline: 1.5px solid var(--accent); }
    .hh { font-family: var(--font-mono); font-size: 12px; color: var(--ink-2); }
    .ht2 { font-weight: 700; font-size: 14px; }
    .hp { font-size: 11px; color: var(--rain); }
    .none { padding: 20px; color: var(--ink-3); }
  `,
  template: `
    <dialog #dlg (close)="close.emit()" (click)="onBackdrop($event)">
      @if (day(); as d) {
        <div class="head">
          <app-weather-icon [kind]="d.kind" [size]="56" />
          <div class="ht">
            <div class="hdow">{{ d.dow }} <span class="hdate">{{ d.date }}</span></div>
            <div class="hcond">máx {{ d.hi }}° · mín {{ d.lo }}° · chuva {{ d.pop }}%</div>
          </div>
          <button class="x" (click)="close.emit()" aria-label="Fechar">✕</button>
        </div>
 
        <div class="hours">
          @for (h of dayHours(); track h.t) {
            <div class="hr">
              <div class="hh">{{ label(h.t) }}</div>
              <app-weather-icon [kind]="h.kind" [night]="!!h.night" [size]="26" />
              <div class="ht2">{{ h.temp }}°</div>
              <div class="hp">💧{{ h.pop }}%</div>
            </div>
          } @empty {
            <p class="none">Sem detalhamento por hora para este dia.</p>
          }
        </div>
      }
    </dialog>
  `,
})
export class DayDetail {
  private readonly ws = inject(WeatherService);
  readonly day = input<DayForecast | null>(null);
  readonly close = output<void>();
  private readonly dlg = viewChild<ElementRef<HTMLDialogElement>>('dlg');

  /** As 24 horas do dia selecionado (casadas pelo iso YYYY-MM-DD). */
  protected readonly dayHours = computed(() => {
    const d = this.day();
    if (!d?.iso) return [];
    return this.ws.hourlyAll().filter((h) => h.t.slice(0, 10) === d.iso);
  });

  constructor() {
    // Abre/fecha o <dialog> conforme o signal `day`.
    effect(() => {
      const ref = this.dlg();
      if (!ref) return;
      const el = ref.nativeElement;
      if (this.day()) {
        if (!el.open) el.showModal();
      } else if (el.open) {
        el.close();
      }
    });
  }

  protected label(t: string): string {
    return `${t.slice(11, 13)}h`;
  }

  protected onBackdrop(e: MouseEvent): void {
    // Clique no fundo (fora do conteúdo) fecha o modal.
    if (e.target === this.dlg()?.nativeElement) this.close.emit();
  }
}