import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  CurrentWeather,
  DayForecast,
  GeoResult,
  HourFull,
  HourPoint,
  RadarCell,
  ThemeTile,
  Tide,
  WeatherAlert,
} from './weather.model';

interface WeatherBundle {
  location: string;
  current: CurrentWeather;
  hourly: HourPoint[];
  hourlyAll: HourFull[];
  daily: DayForecast[];
  alerts: WeatherAlert[];
}

/**
 * Dados do clima. "Agora", previsão e horas vêm REAIS do backend (/api/weather,
 * que por baixo usa a Open-Meteo). Se a API falhar, cai num mock pra não deixar
 * a tela vazia. Alertas/tiles/radar seguem de exemplo por enquanto.
 */
@Injectable({ providedIn: 'root' })
export class WeatherService {
  private readonly http = inject(HttpClient);

  readonly location = signal('São Paulo, SP');
  readonly current = signal<CurrentWeather | null>(null);
  readonly forecast = signal<DayForecast[]>([]);
  readonly hours = signal<HourPoint[]>([]);
  readonly hourlyAll = signal<HourFull[]>([]);
  readonly alerts = signal<WeatherAlert[]>([]);
  readonly tides = signal<Tide[]>([]);
  readonly usingMock = signal(false);
  /** Coordenadas do local atual — o mapa do radar lê isto pra se centralizar. */
  readonly coords = signal<{ lat: number; lon: number }>({ lat: -23.55, lon: -46.63 });

  constructor() {
    // Local padrão: São Paulo. (A busca de cidade é o exercício — ver EXERCICIOS.md.)
    this.load(-23.55, -46.63, 'São Paulo, SP');
  }

  load(lat: number, lon: number, city: string): void {
    this.location.set(city);
    this.coords.set({ lat, lon });
    this.http
      .get<WeatherBundle>(`${environment.apiUrl}/weather`, { params: { lat, lon, city } })
      .subscribe({
        next: (b) => {
          this.current.set(b.current);
          this.forecast.set(b.daily);
          this.hours.set(b.hourly);
          this.hourlyAll.set(b.hourlyAll ?? []);
          this.alerts.set(b.alerts ?? []);
          this.usingMock.set(false);
        },
        error: () => this.applyMock(),
      });

    // Marés (best-effort; vem vazio se a cidade não for costeira).
    this.http
      .get<Tide[]>(`${environment.apiUrl}/tides`, { params: { lat, lon } })
      .subscribe({
        next: (t) => this.tides.set(t ?? []),
        error: () => this.tides.set([]),
      });
  }

  /** Busca cidades pelo nome (usado pela barra de busca). */
  search(q: string): Observable<GeoResult[]> {
    return this.http.get<GeoResult[]>(`${environment.apiUrl}/geocode`, { params: { q } });
  }

  private applyMock(): void {
    this.current.set({
      temp: 27, feels: 29, cond: 'Sol entre nuvens', kind: 'solnuvem',
      wind: '12 km/h', humidity: '68%', pop: '30%', uv: '5',
    });
    this.hours.set([
      { hour: '06h', temp: 18 }, { hour: '09h', temp: 21 }, { hour: '12h', temp: 25 },
      { hour: '15h', temp: 27 }, { hour: '18h', temp: 24 }, { hour: '21h', temp: 20 },
    ]);
    this.forecast.set(this.mockForecast());
    this.hourlyAll.set([]);
    this.alerts.set([]);
    this.tides.set([]);
    this.usingMock.set(true);
  }

  private mockForecast(): DayForecast[] {
    const dows = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
    const kinds: DayForecast['kind'][] = ['sol', 'solnuvem', 'nuvem', 'chuva', 'raio', 'solnuvem', 'sol', 'chuva'];
    const pops = [5, 20, 40, 70, 85, 30, 15, 60];
    const base = new Date();
    return Array.from({ length: 15 }, (_, i) => {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      return {
        dow: dows[d.getDay()],
        date: `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`,
        kind: kinds[i % kinds.length],
        hi: 22 + ((i * 4) % 9),
        lo: 15 + ((i * 3) % 6),
        pop: pops[i % pops.length],
        today: i === 0,
      };
    });
  }

  // ---- ainda de exemplo (mock) ----
  tiles(): ThemeTile[] {
    return [
      { label: 'Qualidade do ar', value: '42', note: 'Boa', tone: 'good' },
      { label: 'Índice UV', value: '5', note: 'Moderado', tone: 'warn' },
      { label: 'Pólen', value: 'Alto', note: 'Gramíneas', tone: 'warn' },
      { label: 'Maré alta', value: '1,4m', note: '17:52', tone: 'ink-3' },
    ];
  }

  radar(): { steps: string[]; cells: RadarCell[] } {
    return {
      steps: ['agora', '+30 min', '+1 h', '+2 h', '+3 h', '+4 h'],
      cells: [
        { name: 'Norte', cx: 120, cy: 108, r: 46, series: [1, 1, 2, 2, 1, 0] },
        { name: 'Nordeste', cx: 236, cy: 140, r: 40, series: [0, 1, 1, 2, 3, 2] },
        { name: 'Centro-Oeste', cx: 150, cy: 192, r: 38, series: [0, 0, 1, 1, 2, 1] },
        { name: 'Sudeste', cx: 202, cy: 236, r: 34, series: [2, 3, 3, 2, 1, 0] },
        { name: 'Sul', cx: 165, cy: 300, r: 30, series: [3, 2, 1, 1, 0, 0] },
      ],
    };
  }
}
