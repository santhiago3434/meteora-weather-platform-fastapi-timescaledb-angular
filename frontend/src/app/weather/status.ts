import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { HealthResponse, HealthService } from '../health/health.service';

type State = 'loading' | 'ok' | 'bad' | 'offline';

@Component({
  selector: 'app-status',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="card status">
      <div class="card-h" style="padding:2px 0 6px"><span class="eyebrow">Status do sistema</span></div>
      <div class="row"><span>API</span><span class="st"><span class="led" [style.background]="led(apiState())"></span>{{ label(apiState()) }}</span></div>
      <div class="row"><span>Banco (TimescaleDB)</span><span class="st"><span class="led" [style.background]="led(dbState())"></span>{{ label(dbState()) }}</span></div>
      <div class="row"><span>Redis</span><span class="st"><span class="led" [style.background]="led(redisState())"></span>{{ label(redisState()) }}</span></div>
    </section>
  `,
})
export class Status implements OnInit {
  private readonly svc = inject(HealthService);
  private readonly health = signal<HealthResponse | null>(null);
  private readonly failed = signal(false);

  private stateFor(value: string | undefined): State {
    if (this.failed()) return 'offline';
    if (!this.health()) return 'loading';
    return value === 'ok' ? 'ok' : 'bad';
  }

  apiState = computed(() => this.stateFor(this.health()?.status));
  dbState = computed(() => this.stateFor(this.health()?.checks.database));
  redisState = computed(() => this.stateFor(this.health()?.checks.redis));

  led(s: State): string {
    return s === 'ok' ? 'var(--good)' : s === 'loading' ? 'var(--ink-3)' : 'var(--crit)';
  }

  label(s: State): string {
    return s === 'ok' ? 'ok' : s === 'loading' ? '…' : s === 'offline' ? 'offline' : 'erro';
  }

  ngOnInit(): void {
    this.svc.getHealth().subscribe({
      next: (h) => this.health.set(h),
      error: () => this.failed.set(true),
    });
  }
}
