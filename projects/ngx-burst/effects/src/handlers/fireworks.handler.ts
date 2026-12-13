import { NgxbEffectHandler, NgxbEffectOrigin, NgxbParticle, NgxbParticleEmitter } from '../effects.models';

export interface NgxbFireworkOptions {
  /**
   * Firework spark particle colors.
   * If launchFromBottom and showTrail are true, the first color provided is used for the rocket and trail particles.
   */
  colors?: string[];
  /**
   * Launch the firework in a "rocket" from the bottom of the screen before bursting.
   * Launch location on the x axis randomly varies +/-120 pixels from middle.
   */
  launchFromBottom?: boolean;
  /** Show a stream of particles trailing behind the firework's rocket as it launches. */
  showTrail?: boolean;
}

class NgxbTrailParticle implements NgxbParticle {
  private readonly decay: number;
  private readonly vx: number;
  private readonly vy: number;

  private alpha = 1;
  private radius: number;

  constructor(
    private readonly color: string,

    private x: number,
    private y: number,

    public isSmoke: boolean
  ) {
    // Slight sideways jitter so the trail looks organic rather than a rigid line
    this.vx = (Math.random() - 0.5) * (isSmoke ? 28 : 18);
    this.vy = 15 + Math.random() * 25; // Gentle downward drift
    this.radius = isSmoke ? 2.5 + Math.random() * 2 : 1.5;
    this.decay = isSmoke ? 1.6 : 2.8; // Embers burn out faster than smoke
    if (isSmoke) {
      this.alpha = 0.3;
    }
  }

  update(dt: number): boolean {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.radius += dt * 2.5; // Subtle expansion as smoke dissipates
    this.alpha -= this.decay * dt;
    return this.alpha > 0;
  }

  draw(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.globalAlpha = Math.max(0, this.alpha);
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

class NgxbSparkParticle implements NgxbParticle {
  private readonly decay: number;
  private readonly gravity = 320; // px/s²
  private readonly drag = 0.96;

  private vx = 0;
  private vy = 0;
  private alpha = 1;

  constructor(
    private readonly color: string,

    private x: number,
    private y: number,

    public angle: number,
    public speed: number
  ) {
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.decay = 0.9 + Math.random() * 0.6; // fades out in ~0.7-1.1s
  }

  update(dt: number): boolean {
    this.vx *= Math.pow(this.drag, dt * 60);
    this.vy = this.vy * Math.pow(this.drag, dt * 60) + this.gravity * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.alpha -= this.decay * dt;
    return this.alpha > 0;
  }

  draw(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.globalAlpha = Math.max(0, this.alpha);
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

class NgxbRocketParticle implements NgxbParticle {
  private readonly vx: number;
  private readonly vy: number;
  private readonly trailInterval = 0.016; // Emit trail particles ~60 times/sec

  private x: number;
  private y: number;
  private elapsed = 0;
  private trailTimer = 0;

  constructor(
    private readonly duration: number,
    private readonly color: string,
    private readonly showTrail: boolean,
    private readonly onDetonate: (x: number, y: number) => NgxbParticle[],

    public target: NgxbEffectOrigin
  ) {
    this.x = target.x + (Math.random() - 0.5) * 120;
    this.y = window.innerHeight;
    this.vx = (target.x - this.x) / duration;
    this.vy = (target.y - this.y) / duration;
  }

  update(dt: number, emit: NgxbParticleEmitter): boolean {
    this.elapsed += dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    if (this.showTrail) {
      this.trailTimer += dt;
      if (this.trailTimer >= this.trailInterval) {
        this.trailTimer %= this.trailInterval;
        emit([
          new NgxbTrailParticle(this.color, this.x, this.y, false), // Hot colored ember
          new NgxbTrailParticle('#333333', this.x, this.y, true), // Smoke puff
        ]);
      }
    }

    if (this.elapsed >= this.duration) {
      emit(this.onDetonate(this.x, this.y));
      return false;
    }
    return true;
  }

  draw(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export class NgxbFireworksHandler implements NgxbEffectHandler<NgxbFireworkOptions> {
  readonly type = 'fireworks';
  readonly defaultColors = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93'];

  spawn(origin: NgxbEffectOrigin, options?: NgxbFireworkOptions): NgxbParticle[] {
    const colors = options?.colors?.length ? options.colors : this.defaultColors;
    // TODO - option this?
    const count = 65;
    const showTrail = options?.showTrail ?? false;

    const detonate = (x: number, y: number) => {
      const sparks: NgxbParticle[] = [];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.15;
        const speed = 90 + Math.random() * 240;
        const color = colors[Math.floor(Math.random() * colors.length)];
        sparks.push(new NgxbSparkParticle(color, x, y, angle, speed));
      }
      return sparks;
    }

    return options?.launchFromBottom
      ? [new NgxbRocketParticle(0.45, colors[0], showTrail, detonate, origin)]
      : detonate(origin.x, origin.y);
  }
}
