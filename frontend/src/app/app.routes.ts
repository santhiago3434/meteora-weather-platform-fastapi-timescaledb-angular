import { Routes } from '@angular/router';

import { AlertasPage } from './sections/alertas-page';
import { DireitosAutorais } from './sections/direitos-autorais';
import { Furacoes } from './sections/furacoes';
import { Mares } from './sections/mares';
import { Previsao } from './sections/previsao';
import { QualidadeAr } from './sections/qualidade-ar';
import { RadarMap } from './sections/radar-map';
import { Uv } from './sections/uv';

export const routes: Routes = [
  { path: '', redirectTo: 'previsao', pathMatch: 'full' },
  { path: 'previsao', component: Previsao, title: 'Previsão · Meteora' },
  { path: 'radar', component: RadarMap, title: 'Radar · Meteora' },
  { path: 'alertas', component: AlertasPage, title: 'Alertas severos · Meteora' },
  { path: 'furacoes', component: Furacoes, title: 'Furacões · Meteora' },
  { path: 'qualidade-ar', component: QualidadeAr, title: 'Qualidade do ar · Meteora' },
  { path: 'uv', component: Uv, title: 'Índice UV · Meteora' },
  { path: 'mares', component: Mares, title: 'Marés · Meteora' },
  { path: 'direitos', component: DireitosAutorais, title: 'Direitos autorais · Meteora' },
  { path: '**', redirectTo: 'previsao' },
];