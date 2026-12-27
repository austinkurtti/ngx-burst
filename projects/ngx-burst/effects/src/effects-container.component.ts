import { afterNextRender, Component, DestroyRef, ElementRef, inject, viewChild } from '@angular/core';
import { NgxbThemeService } from '@austinkurtti/ngx-burst';
import { NgxbParticle, NgxbParticleEmitter } from './effects.models';

interface NgxbActiveParticle {
  particle: NgxbParticle;
  batch: NgxbEffectBatch;
}

interface NgxbEffectBatch {
  particles: Set<NgxbActiveParticle>;
  emit: NgxbParticleEmitter;
  resolve: () => void;
  reject: (reason?: unknown) => void;
  cleanupAbort?: () => void;
}

@Component({
  selector: 'ngxb-effects-container',
  templateUrl: './effects-container.component.html'
})
export class NgxbEffectsContainerComponent {
  private readonly canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly destroyRef = inject(DestroyRef);
  private readonly themeService = inject(NgxbThemeService);

  private readonly batches = new Set<NgxbEffectBatch>();

  private ctx?: CanvasRenderingContext2D;
  private particles: NgxbActiveParticle[] = [];
  private rafId: number | null = null;
  private lastTimestamp = 0;

  constructor() {
    afterNextRender(() => {
      const canvas = this.canvasRef().nativeElement;
      this.ctx = canvas.getContext('2d')!;
      this.syncCanvasSize();

      const onResize = () => this.syncCanvasSize();
      window.addEventListener('resize', onResize, { passive: true });

      this.destroyRef.onDestroy(() => {
        window.removeEventListener('resize', onResize);
        this.cancelAll(new DOMException('Effects container destroyed.', 'AbortError'));
      });

      if (this.particles.length > 0 && this.rafId === null) {
        this.startLoop();
      }
    });
  }

  addParticles(incoming: NgxbParticle[], signal?: AbortSignal): Promise<void> {
    if (signal?.aborted) {
      return Promise.reject(signal.reason ?? new DOMException('Effect aborted.', 'AbortError'));
    }

    if (this.themeService.prefersReducedMotion) {
      return Promise.reject(new Error('Reduced motion preference is enabled.'));
    }

    if (incoming.length === 0) {
      return Promise.resolve();
    }

    return new Promise<void>((resolve, reject) => {
      const batch: NgxbEffectBatch = {
        particles: new Set<NgxbActiveParticle>(),
        emit: (newParticles: NgxbParticle[]) => {
          // Ignore late emissions if this batch was already aborted
          if (!this.batches.has(batch)) return;

          for (const p of newParticles) {
            const entry: NgxbActiveParticle = { particle: p, batch };
            batch.particles.add(entry);
            this.particles.push(entry);
          }
        },
        resolve,
        reject
      };

      for (const p of incoming) {
        const entry: NgxbActiveParticle = { particle: p, batch };
        batch.particles.add(entry);
        this.particles.push(entry);
      }

      this.batches.add(batch);

      if (signal) {
        const onAbort = () => {
          this.abortBatch(batch, signal.reason ?? new DOMException('Effect aborted.', 'AbortError'));
        };
        signal.addEventListener('abort', onAbort, { once: true });
        batch.cleanupAbort = () => signal.removeEventListener('abort', onAbort);
      }

      if (this.ctx && this.rafId === null) {
        this.startLoop();
      }
    });
  }

  cancelAll(reason: unknown = new DOMException('All effects canceled.', 'AbortError')): void {
    for (const batch of [...this.batches]) {
      batch.cleanupAbort?.();
      batch.particles.clear();
      this.batches.delete(batch);
      batch.reject(reason);
    }

    this.particles.length = 0;
    this.stopLoop(true);
  }

  private abortBatch(batch: NgxbEffectBatch, reason: unknown): void {
    if (!this.batches.has(batch)) return;

    batch.cleanupAbort?.();
    this.batches.delete(batch);

    // Swap-and-pop removal for all particles belonging to this aborted batch
    for (let i = this.particles.length - 1; i >= 0; i--) {
      if (this.particles[i].batch === batch) {
        this.particles[i] = this.particles[this.particles.length - 1];
        this.particles.pop();
      }
    }

    batch.particles.clear();
    batch.reject(reason);

    if (this.particles.length === 0) {
      this.stopLoop(true);
    }
  }

  private syncCanvasSize(): void {
    if (!this.ctx) return;

    const canvas = this.canvasRef().nativeElement;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private startLoop(): void {
    if (!this.ctx || this.rafId !== null) return;

    this.lastTimestamp = performance.now();

    const tick = (now: number): void => {
      if (!this.ctx) {
        this.stopLoop(false);
        return;
      }

      const dt = Math.min((now - this.lastTimestamp) / 1000, 0.05);
      this.lastTimestamp = now;

      this.ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      // Swap-and-pop removal avoid allocating a new array every frame
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const entry = this.particles[i];
        const alive = entry.particle.update(dt, entry.batch.emit);

        if (!alive) {
          this.particles[i] = this.particles[this.particles.length - 1];
          this.particles.pop();
          entry.batch.particles.delete(entry);

          // Resolve this batch's promise as soon as all of it's particles finish
          if (entry.batch.particles.size === 0 && this.batches.has(entry.batch)) {
            entry.batch.cleanupAbort?.();
            this.batches.delete(entry.batch);
            entry.batch.resolve();
          }
        } else {
          entry.particle.draw(this.ctx);
        }
      }

      if (this.particles.length > 0) {
        this.rafId = requestAnimationFrame(tick);
      } else {
        this.stopLoop(true);
      }
    };

    this.rafId = requestAnimationFrame(tick);
  }

  private stopLoop(clearCanvas: boolean): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    if (clearCanvas && this.ctx) {
      this.ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }
}
