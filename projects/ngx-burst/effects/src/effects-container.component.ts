import { afterNextRender, Component, DestroyRef, ElementRef, inject, viewChild } from '@angular/core';
import { NgxbThemeService } from '@austinkurtti/ngx-burst';
import { NgxbParticle, NgxbParticleEmitter } from './effects.models';

@Component({
  selector: 'ngxb-effects-container',
  templateUrl: './effects-container.component.html'
})
export class NgxbEffectsContainerComponent {
  private readonly canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly destroyRef = inject(DestroyRef);
  private readonly themeService = inject(NgxbThemeService);

  private readonly emit: NgxbParticleEmitter = (newParticles) => {
    this.particles.push(...newParticles);
  }

  private ctx!: CanvasRenderingContext2D;
  private particles: NgxbParticle[] = [];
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
        if (this.rafId !== null) {
          cancelAnimationFrame(this.rafId);
        }
      });

      if (this.particles.length > 0 && this.rafId === null) {
        this.animate();
      }
    });
  }

  addParticles(incoming: NgxbParticle[]): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      if (this.themeService.prefersReducedMotion) {
        reject();
        return;
      }

      this.particles.push(...incoming);
      if (this.ctx && this.rafId === null) {
        this.animate().then(() => { resolve(); });
      }
    });
  }

  private syncCanvasSize(): void {
    if (!this.ctx) return;

    const canvas = this.canvasRef().nativeElement;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private animate(): Promise<void> {
    return new Promise<void> ((resolve, reject) => {
      this.lastTimestamp = performance.now();

      const cleanup = () => {
        if (this.rafId) {
          cancelAnimationFrame(this.rafId);
        }
        this.rafId = null;
      }

      const tick = (now: number): void => {
        if (!this.ctx) {
          reject();
          return;
        }

        // Clamp dt to 50ms max so tab switching doesn't cause huge physics jumps
        const dt = Math.min((now - this.lastTimestamp) / 1000, 0.05);
        this.lastTimestamp = now;

        this.ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        // Swap-and-pop removal avoids allocating a new array every frame
        for (let i = this.particles.length - 1; i >= 0; i--) {
          const p = this.particles[i];
          if (!p.update(dt, this.emit)) {
            this.particles[i] = this.particles[this.particles.length - 1];
            this.particles.pop();
          } else {
            p.draw(this.ctx);
          }
        }

        // Continue animating if effect still has particles, otherwise end the animation
        if (this.particles.length > 0) {
          this.rafId = requestAnimationFrame(tick);
        } else {
          cleanup();
          resolve();
        }
      }

      this.rafId = requestAnimationFrame(tick);
    });
  }
}
