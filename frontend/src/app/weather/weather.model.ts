export type WeatherKind = 'sol' | 'solnuvem' | 'nuvem' | 'chuva' | 'raio';

export interface CurrentWeather {
  temp: number;
  feels: number;
  cond: string;
  kind: WeatherKind;
  night?: boolean; // true = noite (ícone vira lua)
  wind: string;
  humidity: string;
  pop: string;
  uv: string;
}

export interface DayForecast {
  dow: string;
  date?: string;
  iso?: string;
  kind: WeatherKind;
  hi: number;
  lo: number;
  pop: number;
  today?: boolean;
}

export interface WeatherAlert {
  severity: 'warn' | 'crit';
  kicker: string;
  title: string;
  text: string;
  when: string;
}

export interface ThemeTile {
  label: string;
  value: string;
  note: string;
  tone: 'good' | 'warn' | 'ink-3';
}

export interface HourPoint {
  hour: string;
  temp: number;
}

/** Hora "cheia" da previsão (usada no modal de detalhe do dia). */
export interface HourFull {
  t: string; // ISO "YYYY-MM-DDTHH:MM"
  temp: number;
  pop: number;
  kind: WeatherKind;
  night?: boolean; // true = noite (ícone vira lua)
}

/** Célula de precipitação do radar: intensidade (0 = nada .. 3 = forte) por passo de tempo. */
export interface RadarCell {
  name: string;
  cx: number;
  cy: number;
  r: number;
  series: number[];
}

/** Resultado da busca de cidade (geocoding). */
export interface GeoResult {
  name: string;
  lat: number;
  lon: number;
  country?: string;
}

/** Uma maré (preia-mar ou baixa-mar) do dia. */
export interface Tide {
  hora: string;
  tipo: 'alta' | 'baixa';
  altura: string;
}