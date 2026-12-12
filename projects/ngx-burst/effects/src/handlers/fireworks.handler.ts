import { NgxbEffectHandler, NgxbEffectOrigin, NgxbParticle, NgxbParticleEmitter } from '../effects.models';

export interface NgxbFireworkOptions {
  colors?: string[];
  launchFromBottom?: boolean;
  showTrail?: boolean;
}

class NgxbTrailParticle implements NgxbParticle {
  private readonly _decay: number;

  private _vx = 0;
  private _vy = 0;
  private _alpha = 1;
  private _radius: number;

  constructor(
    private readonly _color: string,

    private _x: number,
    private _y: number,

    public isSmoke: boolean
  ) {
    // Slight sideways jitter so the trail looks organic rather than a rigid line
    this._vx = (Math.random() - 0.5) * (isSmoke ? 28 : 18);
    this._vy = 15 + Math.random() * 25; // Gentle downward drift
    this._radius = isSmoke ? 2.5 + Math.random() * 2 : 1.5;
    this._decay = isSmoke ? 1.6 : 2.8; // Embers burn out faster than smoke
    if (isSmoke) {
      this._alpha = 0.3;
    }
  }

  public update(dt: number): boolean {
    this._x += this._vx * dt;
    this._y += this._vy * dt;
    this._radius += dt * 2.5; // Subtle expansion as smoke dissipates
    this._alpha -= this._decay * dt;
    return this._alpha > 0;
  }

  public draw(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.globalAlpha = Math.max(0, this._alpha);
    ctx.fillStyle = this._color;
    ctx.beginPath();
    ctx.arc(this._x, this._y, this._radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

class NgxbSparkParticle implements NgxbParticle {
  private readonly _decay: number;
  private readonly _gravity = 320; // px/s²
  private readonly _drag = 0.96;

  private _vx = 0;
  private _vy = 0;
  private _alpha = 1;

  constructor(
    private readonly _color: string,

    private _x: number,
    private _y: number,

    public angle: number,
    public speed: number
  ) {
    this._vx = Math.cos(angle) * speed;
    this._vy = Math.sin(angle) * speed;
    this._decay = 0.9 + Math.random() * 0.6; // fades out in ~0.7-1.1s
  }

  public update(dt: number): boolean {
    this._vx *= Math.pow(this._drag, dt * 60);
    this._vy = this._vy * Math.pow(this._drag, dt * 60) + this._gravity * dt;
    this._x += this._vx * dt;
    this._y += this._vy * dt;
    this._alpha -= this._decay * dt;
    return this._alpha > 0;
  }

  public draw(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.globalAlpha = Math.max(0, this._alpha);
    ctx.fillStyle = this._color;
    ctx.beginPath();
    ctx.arc(this._x, this._y, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

class NgxbRocketParticle implements NgxbParticle {
  private readonly _vx: number;
  private readonly _vy: number;
  private readonly trailInterval = 0.016; // Emit trail particles ~60 times/sec

  private _x: number;
  private _y: number;
  private _elapsed = 0;
  private _trailTimer = 0;

  constructor(
    private readonly _duration: number,
    private readonly _color: string,
    private readonly _showTrail: boolean,
    private readonly _onDetonate: (x: number, y: number) => NgxbParticle[],

    public target: NgxbEffectOrigin
  ) {
    this._x = target.x + (Math.random() - 0.5) * 120;
    this._y = window.innerHeight;
    this._vx = (target.x - this._x) / _duration;
    this._vy = (target.y - this._y) / _duration;
  }

  public update(dt: number, emit: NgxbParticleEmitter): boolean {
    this._elapsed += dt;
    this._x += this._vx * dt;
    this._y += this._vy * dt;

    if (this._showTrail) {
      this._trailTimer += dt;
      if (this._trailTimer >= this.trailInterval) {
        this._trailTimer %= this.trailInterval;
        emit([
          new NgxbTrailParticle(this._color, this._x, this._y, false), // Hot colored ember
          new NgxbTrailParticle('#333333', this._x, this._y, true), // Smoke puff
        ]);
      }
    }

    if (this._elapsed >= this._duration) {
      emit(this._onDetonate(this._x, this._y));
      return false;
    }
    return true;
  }

  public draw(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.fillStyle = this._color;
    ctx.beginPath();
    ctx.arc(this._x, this._y, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export class NgxbFireworksHandler implements NgxbEffectHandler<NgxbFireworkOptions> {
  public readonly type = 'fireworks';
  public readonly defaultColors = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93'];

  public spawn(origin: NgxbEffectOrigin, options?: NgxbFireworkOptions): NgxbParticle[] {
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
