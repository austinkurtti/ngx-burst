import { afterNextRender, Component, DestroyRef, ElementRef, inject, viewChild } from '@angular/core';
import { NgxbThemeService } from '@austinkurtti/ngx-burst/core';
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
        this.startLoop();
      }
    });
  }

  addParticles(incoming: NgxbParticle[]): void {
    if (this.themeService.prefersReducedMotion) return;

    this.particles.push(...incoming);
    if (this.ctx && this.rafId === null) {
      this.startLoop();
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
    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame(this.tick);
  }

  private readonly tick = (now: number): void => {
    if (!this.ctx) return;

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

    // Continue loop if effect still has particles, otherwise end the loop
    if (this.particles.length > 0) {
      this.rafId = requestAnimationFrame(this.tick);
    } else {
      this.rafId = null;
    }
  }
}
