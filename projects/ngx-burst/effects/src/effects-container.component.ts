import { afterNextRender, Component, DestroyRef, ElementRef, inject, viewChild } from '@angular/core';
import { NgxbParticle, NgxbParticleEmitter } from './effects.models';

@Component({
  selector: 'ngxb-effects-container',
  templateUrl: './effects-container.component.html'
})
export class NgxbEffectsContainerComponent {
  private readonly _canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly _destroyRef = inject(DestroyRef);

  private readonly _emit: NgxbParticleEmitter = (newParticles) => {
    this._particles.push(...newParticles);
  }

  private _ctx!: CanvasRenderingContext2D;
  private _particles: NgxbParticle[] = [];
  private _rafId: number | null = null;
  private _lastTimestamp = 0;

  constructor() {
    afterNextRender(() => {
      const canvas = this._canvasRef().nativeElement;
      this._ctx = canvas.getContext('2d')!;
      this._syncCanvasSize();

      const onResize = () => this._syncCanvasSize();
      window.addEventListener('resize', onResize, { passive: true });
      this._destroyRef.onDestroy(() => {
        window.removeEventListener('resize', onResize);
        if (this._rafId !== null) {
          cancelAnimationFrame(this._rafId);
        }
      });

      if (this._particles.length > 0 && this._rafId === null) {
        this._startLoop();
      }
    });
  }

  public addParticles(incoming: NgxbParticle[]): void {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    this._particles.push(...incoming);
    if (this._ctx && this._rafId === null) {
      this._startLoop();
    }
  }

  private _syncCanvasSize(): void {
    if (!this._ctx) return;

    const canvas = this._canvasRef().nativeElement;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private _startLoop(): void {
    this._lastTimestamp = performance.now();
    this._rafId = requestAnimationFrame(this._tick);
  }

  private _tick = (now: number): void => {
    if (!this._ctx) return;

    // Clamp dt to 50ms max so tab switching doesn't cause huge physics jumps
    const dt = Math.min((now - this._lastTimestamp) / 1000, 0.05);
    this._lastTimestamp = now;

    this._ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    // Swap-and-pop removal avoids allocating a new array every frame
    for (let i = this._particles.length - 1; i >= 0; i--) {
      const p = this._particles[i];
      if (!p.update(dt, this._emit)) {
        this._particles[i] = this._particles[this._particles.length - 1];
        this._particles.pop();
      } else {
        p.draw(this._ctx);
      }
    }

    // Continue loop if effect still has particles, otherwise end the loop
    if (this._particles.length > 0) {
      this._rafId = requestAnimationFrame(this._tick);
    } else {
      this._rafId = null;
    }
  }
}
