/**
 * Cidades de acesso rápido (os "chips" no topo).
 *
 * Pra ADICIONAR mais: copie uma linha e troque n (nome), uf (estado), lat e lon.
 * As coordenadas você acha no Google buscando "<cidade> latitude longitude",
 * ou testando no /docs do backend (/api/geocode?q=<cidade>).
 */
export interface City {
  n: string;   // nome exibido no chip
  uf: string;  // sigla do estado (ex.: SP)
  lat: number;
  lon: number;
}

export const CITIES: City[] = [
  { n: 'São Paulo',            uf: 'SP', lat: -23.55, lon: -46.63 },
  { n: 'Cuiabá',               uf: 'MT', lat: -15.60, lon: -56.10 },
  { n: 'Florianópolis',        uf: 'SC', lat: -27.59, lon: -48.55 },
  { n: 'Curitiba',             uf: 'PR', lat: -25.43, lon: -49.27 },
  { n: 'Paranaguá',            uf: 'PR', lat: -25.52, lon: -48.52 },
  { n: 'Ilha Comprida',        uf: 'SP', lat: -24.74, lon: -47.54 },
  { n: 'Itanhaém',             uf: 'SP', lat: -24.18, lon: -46.79 },
  { n: 'Peruíbe',              uf: 'SP', lat: -24.32, lon: -47.00 },
  { n: 'Itariri',              uf: 'SP', lat: -24.29, lon: -47.17 },
  { n: 'Cananéia',             uf: 'SP', lat: -25.01, lon: -47.93 },
  { n: 'Vitória da Conquista', uf: 'BA', lat: -14.86, lon: -40.84 },
  { n: 'Ilhéus',               uf: 'BA', lat: -14.79, lon: -39.04 },
  { n: 'Aracaju',              uf: 'SE', lat: -10.91, lon: -37.07 },
  { n: 'Recife',               uf: 'PE', lat: -8.05, lon: -34.88 },
  { n: 'Belém',                uf: 'PA', lat: -1.46, lon: -48.50 },
];
