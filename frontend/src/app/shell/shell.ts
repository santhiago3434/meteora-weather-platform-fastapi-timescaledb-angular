import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { BannerInmet } from '../ads/banner-inmet';
import { BannerClimatempo } from '../ads/banner-climatempo';
import { BannerCat } from '../ads/banner-cat';
import { ThemeService } from '../core/theme.service';
import { Status } from '../weather/status';
import { CITIES, City } from '../weather/cities';
import { GeoResult } from '../weather/weather.model';
import { WeatherService } from '../weather/weather.service';

/** Casca da aplicação: topo + navegação + área roteada + lateral (anúncios/status). */
@Component({
  selector: 'app-shell',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Status, BannerInmet, BannerClimatempo, BannerCat],
  styles: `
    .searchbar { position: relative; }
    .search-input { flex: 1; min-width: 0; border: none; background: transparent; color: var(--ink); font: inherit; outline: none; }
    .search-input::placeholder { color: var(--ink-2); }
    .results { position: absolute; top: calc(100% + 6px); left: 0; right: 0; z-index: 60;
      margin: 0; padding: 6px; list-style: none; background: var(--surface);
      border: 1px solid var(--border); border-radius: 12px; box-shadow: 0 14px 34px rgba(0,0,0,.28); }
    .results li button { width: 100%; text-align: left; background: none; border: none; color: var(--ink);
      font: inherit; padding: 9px 10px; border-radius: 8px; cursor: pointer; }
    .results li button:hover { background: var(--surface-2); }
    .results .none { padding: 9px 10px; color: var(--ink-3); font-size: 13px; }
    .cities { display: flex; gap: 8px; overflow-x: auto; padding: 2px 2px 6px; scrollbar-width: thin; }
    .citychip { flex: none; padding: 6px 12px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); color: var(--ink-2); font: inherit; font-size: 13px; cursor: pointer; white-space: nowrap; }
    .citychip:hover { color: var(--ink); border-color: var(--accent); }
    .citychip.on { color: var(--accent); border-color: var(--accent); background: color-mix(in srgb, var(--accent) 14%, transparent); font-weight: 600; }
    .foot-link { color: var(--accent); text-decoration: none; }
    .foot-link:hover { text-decoration: underline; }
  `,
  template: `
    <div class="wrap">
      <header class="topbar">
        <div class="brand">
          <svg class="logo" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <circle cx="30" cy="17" r="9" fill="var(--sun)" />
            <g stroke="var(--sun)" stroke-width="2.4" stroke-linecap="round">
              <path d="M30 3v4M30 27v4M44 17h-4M20 17h-4M40 7l-3 3M23 24l-3 3M40 27l-3-3M23 10l-3-3" />
            </g>
            <path d="M14 40h18a8 8 0 0 0 .6-15.98A11 11 0 0 0 11.2 27 7 7 0 0 0 12 40h2Z" fill="var(--accent)" />
          </svg>
          <div><h1>Meteora</h1><div class="tag">inteligência climática</div></div>
        </div>
 
        <div class="searchbar">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.2-3.2" stroke-linecap="round" /></svg>
          <input class="search-input" type="text" [value]="query()" [placeholder]="location()"
                 (input)="onInput($event)" (focus)="focused.set(true)" (blur)="onBlur()"
                 aria-label="Buscar cidade" autocomplete="off" />
          @if (open()) {
            <ul class="results">
              @for (r of results(); track r.name) {
                <li><button type="button" (mousedown)="pick(r)">{{ r.name }}</button></li>
              } @empty {
                <li class="none">Nenhuma cidade encontrada</li>
              }
            </ul>
          }
        </div>
 
        <button class="icon-btn" (click)="theme.toggle()" aria-label="Alternar tema claro e escuro" title="Alternar tema">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" /></svg>
        </button>
      </header>
 
      <div class="cities" role="group" aria-label="Cidades rápidas">
        @for (c of cities; track c.n) {
          <button class="citychip" [class.on]="isActive(c)" (click)="pickCity(c)">{{ c.n }}</button>
        }
      </div>
 
      <nav class="nav" aria-label="Seções">
        <a class="chip" routerLink="/previsao" routerLinkActive="is-active">Previsão</a>
        <a class="chip" routerLink="/radar" routerLinkActive="is-active">Radar</a>
        <a class="chip" routerLink="/alertas" routerLinkActive="is-active">Alertas severos</a>
        <a class="chip" routerLink="/furacoes" routerLinkActive="is-active">Furacões</a>
        <a class="chip" routerLink="/qualidade-ar" routerLinkActive="is-active">Qualidade do ar</a>
        <a class="chip" routerLink="/uv" routerLinkActive="is-active">Índice UV</a>
        <a class="chip" routerLink="/mares" routerLinkActive="is-active">Marés</a>
      </nav>
 
      <div class="grid">
        <div class="col"><router-outlet /></div>
        <aside class="rail" aria-label="Anúncios e status">
          <app-banner-inmet />
          <app-banner-climatempo />
          <app-banner-cat />
          <app-status />
        </aside>
      </div>
 
      <p class="foot">Meteora · previsão em tempo real via <b>Open-Meteo</b> · alertas ilustrativos ·
        <a routerLink="/direitos" class="foot-link">Direitos autorais</a></p>
    </div>
  `,
})
export class Shell {
  private readonly ws = inject(WeatherService);
  protected readonly theme = inject(ThemeService);
  protected readonly location = this.ws.location;

  protected readonly query = signal('');
  protected readonly results = signal<GeoResult[]>([]);
  protected readonly focused = signal(false);
  protected readonly open = computed(() => this.focused() && this.query().trim().length >= 2);

  private timer: ReturnType<typeof setTimeout> | undefined;

  protected onInput(e: Event): void {
    const q = (e.target as HTMLInputElement).value;
    this.query.set(q);
    clearTimeout(this.timer);
    if (q.trim().length < 2) {
      this.results.set([]);
      return;
    }
    // Debounce: só busca 300ms depois da última tecla.
    this.timer = setTimeout(() => {
      this.ws.search(q.trim()).subscribe({
        next: (r) => this.results.set(r),
        error: () => this.results.set([]),
      });
    }, 300);
  }

  protected pick(r: GeoResult): void {
    this.ws.load(r.lat, r.lon, r.name); // recarrega clima + recentraliza o mapa (via signals)
    this.query.set('');
    this.results.set([]);
    this.focused.set(false);
  }

  protected onBlur(): void {
    // Atraso pra permitir o clique num resultado antes de fechar a lista.
    setTimeout(() => this.focused.set(false), 150);
  }

  // --- cidades rápidas (chips do topo) ---
  protected readonly cities = CITIES;

  protected pickCity(c: City): void {
    this.ws.load(c.lat, c.lon, `${c.n}, ${c.uf}`);
  }

  protected isActive(c: City): boolean {
    return this.location() === `${c.n}, ${c.uf}`;
  }
}
