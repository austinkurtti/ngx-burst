import { NgxbEffectHandler, NgxbEffectOrigin, NgxbParticle } from '../effects.models';

export interface NgxbWaterRippleOptions {
  /** Ring stroke color (default: '#38bdf8') */
  color?: string;
  /** Number of concentric wave rings (default: 4) */
  ringCount?: number;
  /** Maximum radius of the outermost ring in pixels (default: 130) */
  maxRadius?: number;
  /** Total duration of each wave in seconds (default: 1.4) */
  duration?: number;
  /** Delay between consecutive rings in seconds (default: 0.16) */
  stagger?: number;
  /** Initial stroke thickness in pixels (default: 3) */
  lineWidth?: number;
}

class NgxbRippleWaveParticle implements NgxbParticle {
  private elapsed = 0;

  constructor(
    private readonly x: number,
    private readonly y: number,
    private readonly delay: number,
    private readonly duration: number,
    private readonly maxRadius: number,
    private readonly initialAlpha: number,
    private readonly initialLineWidth: number,
    private readonly color: string
  ) {}

  update(dt: number): boolean {
    this.elapsed += dt;
    return this.elapsed < this.delay + this.duration;
  }

  draw(ctx: CanvasRenderingContext2D): void {
    // Wait until this ring's stagger delay has passed
    if (this.elapsed < this.delay) return;

    const activeTime = this.elapsed - this.delay;
    const t = Math.min(activeTime / this.duration, 1);

    // Quadratic ease-out mimics natural wave energy dissipation in water
    const ease = 1 - Math.pow(1 - t, 2.2);
    const radius = 4 + (this.maxRadius - 4) * ease;

    // Fade smoothly in during the first 10% so rings don't pop harshly, then fade out
    const fadeIn = Math.min(t / 0.1, 1);
    const fadeOut = Math.pow(1 - t, 1.5);
    const alpha = this.initialAlpha * fadeIn * fadeOut;

    if (alpha <= 0.005) return;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = this.color;
    ctx.lineWidth = Math.max(0.5, this.initialLineWidth * (1 - t * 0.75));
    ctx.beginPath();
    ctx.arc(this.x, this.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

class NgxbSplashCenterParticle implements NgxbParticle {
  private elapsed = 0;
  private readonly duration = 0.25;

  constructor(
    private readonly x: number,
    private readonly y: number,
    private readonly color: string
  ) {}

  update(dt: number): boolean {
    this.elapsed += dt;
    return this.elapsed < this.duration;
  }

  draw(ctx: CanvasRenderingContext2D): void {
    const t = Math.min(Math.max(this.elapsed / this.duration, 0), 1);
    const radius = 5 * (1 - t);
    const alpha = 0.7 * (1 - t);

    if (radius <= 0) return;

    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export class NgxbWaterRippleHandler implements NgxbEffectHandler<NgxbWaterRippleOptions> {
  readonly type = 'ripple';

  spawn(origin: NgxbEffectOrigin, options?: NgxbWaterRippleOptions): NgxbParticle[] {
    const color = options?.color ?? '#38bdf8';
    const ringCount = options?.ringCount ?? 4;
    const maxRadius = options?.maxRadius ?? 130;
    const duration = options?.duration ?? 1.4;
    const stagger = options?.stagger ?? 0.16;
    const lineWidth = options?.lineWidth ?? 3;

    const particles: NgxbParticle[] = [new NgxbSplashCenterParticle(origin.x, origin.y, color)];

    for (let i = 0; i < ringCount; i++) {
      // Each trailing wave carries slightly less energy (smaller radius, lighter stroke)
      const energyFalloff = 1 - i * 0.14;
      particles.push(
        new NgxbRippleWaveParticle(
          origin.x,
          origin.y,
          i * stagger,
          duration,
          maxRadius * Math.max(0.4, energyFalloff),
          0.75 * Math.max(0.35, energyFalloff),
          lineWidth * Math.max(0.5, energyFalloff),
          color
        )
      );
    }

    return particles;
  }
}
