import { HttpClient } from '@angular/common/http';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { WeatherService } from '../weather/weather.service';

// O Leaflet vem por CDN (ver index.html), então o global "L" existe em runtime.
declare const L: any;

/** Um quadro do radar do RainViewer: instante (epoch em segundos) + caminho do tile. */
interface RainFrame {
  time: number;
  path: string;
}

/** Radar de chuva ao vivo: mapa real (Leaflet) + camada de precipitação (RainViewer). */
@Component({
  selector: 'app-radar-map',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host { display: flex; flex-direction: column; gap: 18px; }
    .map { padding: 16px 18px 18px; }
    .leaflet-map { height: 460px; width: 100%; border-radius: 14px; overflow: hidden; border: 1px solid var(--border); background: var(--surface-2); }
    .controls { display: flex; align-items: center; gap: 12px; margin-top: 12px; padding: 0 2px; }
    .controls input[type=range] { flex: 1; accent-color: var(--accent); }
    .controls input[type=range]:disabled { opacity: .4; }
    .play { width: 38px; height: 38px; border-radius: 10px; border: 1px solid var(--border); background: var(--surface-2); color: var(--ink); cursor: pointer; display: grid; place-items: center; flex: none; }
    .play:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
    .play:disabled { opacity: .4; cursor: default; }
    .stepnow { font-family: var(--font-mono); font-size: 13px; color: var(--ink-2); min-width: 62px; text-align: right; }
    .legend { display: flex; align-items: center; gap: 10px; margin-top: 12px; font-size: 12px; color: var(--ink-2); }
    .legend .bar { height: 10px; flex: 1; max-width: 220px; border-radius: 5px;
      background: linear-gradient(90deg, #7cc4ff, #3ea6ff, #46d67f, #ecc94b, #f56565); }
    .info { margin-top: 8px; font-size: 13px; color: var(--ink-3); min-height: 20px; padding: 0 2px; }
  `,
  template: `
    <section class="card map">
      <div class="card-h">
        <span class="eyebrow">Radar — chuva ao vivo</span>
        <h2>{{ ws.location() }}</h2>
        <span class="spacer"></span>
      </div>

      <div #mapEl class="leaflet-map"></div>

      <div class="controls">
        <button class="play" (click)="togglePlay()" [disabled]="frames().length === 0"
                [attr.aria-label]="playing() ? 'Pausar' : 'Reproduzir'">
          @if (playing()) {
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" /><rect x="14" y="5" width="4" height="14" /></svg>
          } @else {
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5v14l12-7z" /></svg>
          }
        </button>
        <input type="range" min="0" [max]="maxStep()" [value]="step()" (input)="setStep($event)"
               [disabled]="frames().length === 0" aria-label="Linha do tempo do radar" />
        <span class="stepnow">{{ stepLabel() }}</span>
      </div>

      <div class="legend">
        <span>Fraca</span>
        <span class="bar"></span>
        <span>Forte</span>
      </div>

      <div class="info">{{ info() }}</div>
    </section>
  `,
})
export class RadarMap implements AfterViewInit, OnDestroy {
  protected readonly ws = inject(WeatherService);
  private readonly http = inject(HttpClient);
  private readonly mapEl = viewChild.required<ElementRef<HTMLDivElement>>('mapEl');

  protected readonly frames = signal<RainFrame[]>([]);
  protected readonly step = signal(0);
  protected readonly playing = signal(false);
  protected readonly info = signal('Carregando radar…');

  protected readonly maxStep = computed(() => Math.max(0, this.frames().length - 1));
  protected readonly stepLabel = computed(() => {
    const f = this.frames()[this.step()];
    if (!f) return '—';
    return new Date(f.time * 1000).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  });

  private map: any;
  private radarLayer: any;
  private cityMarker: any;
  private host = '';
  private timer: ReturnType<typeof setInterval> | undefined;

  constructor() {
    // Recentraliza o mapa quando a cidade muda (via barra de busca).
    effect(() => {
      const c = this.ws.coords();
      if (this.map) {
        this.map.setView([c.lat, c.lon], this.map.getZoom(), { animate: true });
        this.updateCityMarker(c.lat, c.lon);
      }
    });
  }

  ngAfterViewInit(): void {
    if (typeof L === 'undefined') {
      this.info.set('Não foi possível carregar o mapa (Leaflet). Verifique a conexão.');
      return;
    }
    const c = this.ws.coords();
    this.map = L.map(this.mapEl().nativeElement, { zoomControl: true }).setView([c.lat, c.lon], 6);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 12,
      attribution: '© OpenStreetMap',
    }).addTo(this.map);
    this.updateCityMarker(c.lat, c.lon);
    // Garante o dimensionamento correto após a rota ficar visível.
    setTimeout(() => this.map?.invalidateSize(), 0);
    this.loadFrames();
  }

  /** Ponto marcando a cidade atual (SVG puro do Leaflet — sem imagem de marcador). */
  private updateCityMarker(lat: number, lon: number): void {
    if (!this.map) return;
    if (this.cityMarker) this.map.removeLayer(this.cityMarker);
    const accent = this.cssVar('--accent');
    this.cityMarker = L.circleMarker([lat, lon], {
      radius: 6, color: '#fff', weight: 2, fillColor: accent, fillOpacity: 1,
    }).addTo(this.map);
  }

  /** Busca os quadros do radar no RainViewer (passado + previsão imediata). */
  private loadFrames(): void {
    this.http.get<any>('https://api.rainviewer.com/public/weather-maps.json').subscribe({
      next: (d) => {
        this.host = d.host ?? '';
        const past: RainFrame[] = d.radar?.past ?? [];
        const nowcast: RainFrame[] = d.radar?.nowcast ?? [];
        const frames = [...past, ...nowcast];
        this.frames.set(frames);
        if (frames.length === 0) {
          this.info.set('Radar indisponível agora — mostrando só o mapa.');
          return;
        }
        const start = Math.max(0, past.length - 1); // o quadro "agora"
        this.step.set(start);
        this.showFrame(start);
        this.info.set('Radar de precipitação · últimas ~2h + previsão imediata · fonte RainViewer.');
      },
      error: () => this.info.set('Radar indisponível agora — mostrando só o mapa.'),
    });
  }

  /** Troca a camada de radar visível para o quadro i. */
  private showFrame(i: number): void {
    const f = this.frames()[i];
    if (!this.map || !f) return;
    const url = `${this.host}${f.path}/256/{z}/{x}/{y}/2/1_1.png`;
    const next = L.tileLayer(url, { opacity: 0.6, maxZoom: 12 }).addTo(this.map);
    const prev = this.radarLayer;
    this.radarLayer = next;
    // Remove a anterior só depois da nova entrar (evita piscar).
    if (prev) setTimeout(() => this.map?.removeLayer(prev), 120);
  }

  private cssVar(name: string): string {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#3ea6ff';
  }

  protected setStep(e: Event): void {
    const i = +(e.target as HTMLInputElement).value;
    this.step.set(i);
    this.showFrame(i);
  }

  protected togglePlay(): void {
    if (this.playing()) {
      this.stop();
      return;
    }
    if (this.frames().length === 0) return;
    this.playing.set(true);
    this.timer = setInterval(() => {
      const i = (this.step() + 1) % this.frames().length;
      this.step.set(i);
      this.showFrame(i);
    }, 700);
  }

  private stop(): void {
    this.playing.set(false);
    if (this.timer) clearInterval(this.timer);
  }

  ngOnDestroy(): void {
    this.stop();
    if (this.map) this.map.remove();
  }
}
