import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';

/** Formato da resposta do endpoint /health do backend. */
export interface HealthResponse {
  status: 'ok' | 'degraded';
  checks: {
    database: string;
    redis: string;
  };
}

@Injectable({ providedIn: 'root' })
export class HealthService {
  private readonly http = inject(HttpClient);

  /** Consulta o /health da API Meteora. */
  getHealth(): Observable<HealthResponse> {
    return this.http.get<HealthResponse>(`${environment.apiUrl}/health`);
  }
}
