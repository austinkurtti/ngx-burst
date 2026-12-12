import { NgxbEffectHandler, NgxbEffectOrigin, NgxbParticle } from '../effects.models';

export interface NgxbExplosionOptions {
  /** Primary fire/ember palette */
  colors?: string[];
  /** Overall scale multiplier (default: 1) */
  scale?: number;
  /** Number of shrapnel embers (default: 40) */
  debrisCount?: number;
  /** Whether to spawn lingering dark smoke clouds (default: true) */
  includeSmoke?: boolean;
}

class NgxbFlashParticle implements NgxbParticle {
  private elapsed = 0;
  private readonly duration = 0.16;

  constructor(
    private readonly x: number,
    private readonly y: number,
    private readonly maxRadius: number
  ) {}

  update(dt: number): boolean {
    this.elapsed += dt;
    return this.elapsed < this.duration;
  }

  draw(ctx: CanvasRenderingContext2D): void {
    const progress = Math.min(Math.max(this.elapsed / this.duration, 0), 1);
    const radius = this.maxRadius * (0.3 + 0.7 * progress);
    const alpha = 1 - progress;

    if (radius <= 0 || alpha <= 0) return;

    ctx.save();
    const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, radius);
    gradient.addColorStop(0, `rgba(255, 255, 240, ${alpha})`);
    gradient.addColorStop(0.5, `rgba(255, 180, 50, ${alpha * 0.8})`);
    gradient.addColorStop(1, 'rgba(255, 80, 0, 0)');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(this.x, this.y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

class NgxbBlastRingParticle implements NgxbParticle {
  private elapsed = 0;
  private readonly duration = 0.35;

  constructor(
    private readonly x: number,
    private readonly y: number,
    private readonly maxRadius: number,
    private readonly color: string
  ) {}

  update(dt: number): boolean {
    this.elapsed += dt;
    return this.elapsed < this.duration;
  }

  draw(ctx: CanvasRenderingContext2D): void {
    const t = Math.min(Math.max(this.elapsed / this.duration, 0), 1);
    const ease = 1 - Math.pow(1 - t, 3);
    const radius = this.maxRadius * ease;
    const alpha = (1 - t) * 0.85;

    if (radius <= 0 || alpha <= 0) return;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = this.color;
    ctx.lineWidth = Math.max(1, 8 * (1 - t));
    ctx.beginPath();
    ctx.arc(this.x, this.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

class NgxbDebrisParticle implements NgxbParticle {
  private vx: number;
  private vy: number;
  private prevX: number;
  private prevY: number;
  private alpha = 1;
  private readonly decay: number;
  private readonly drag = 0.89; // Heavy air resistance so debris snaps outward and stalls

  constructor(
    private x: number,
    private y: number,
    angle: number,
    speed: number,
    private readonly color: string,
    private readonly thickness: number
  ) {
    this.prevX = x;
    this.prevY = y;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.decay = 1.4 + Math.random() * 1.1;
  }

  update(dt: number): boolean {
    this.prevX = this.x;
    this.prevY = this.y;

    const damping = Math.pow(this.drag, dt * 60);
    this.vx *= damping;
    this.vy = this.vy * damping + 140 * dt; // Slight gravity pull as embers cool

    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.alpha -= this.decay * dt;
    return this.alpha > 0;
  }

  draw(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.globalAlpha = Math.max(0, this.alpha);
    ctx.strokeStyle = this.color;
    ctx.lineWidth = this.thickness;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(this.prevX, this.prevY);
    ctx.lineTo(this.x, this.y);
    ctx.stroke();
    ctx.restore();
  }
}

class NgxbSmokePlumeParticle implements NgxbParticle {
  private vx: number;
  private vy: number;
  private alpha = 0.55;
  private readonly decay: number;
  private readonly growth: number;

  constructor(
    private x: number,
    private y: number,
    private radius: number,
    private readonly color: string
  ) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 20 + Math.random() * 75;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed - 25; // Gentle upward buoyancy
    this.decay = 0.65 + Math.random() * 0.45;
    this.growth = 18 + Math.random() * 22;
  }

  update(dt: number): boolean {
    this.vx *= Math.pow(0.94, dt * 60);
    this.vy *= Math.pow(0.94, dt * 60);
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.radius += this.growth * dt;
    this.alpha -= this.decay * dt;
    return this.alpha > 0;
  }

  draw(ctx: CanvasRenderingContext2D): void {
    if (this.radius <= 0 || this.alpha <= 0) return;

    ctx.save();
    ctx.globalAlpha = Math.min(1, this.alpha);
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export class NgxbExplosionHandler implements NgxbEffectHandler<NgxbExplosionOptions> {
  readonly type = 'explosion';
  private readonly defaultColors = ['#fff3b0', '#ff9f1c', '#ff5400', '#e63946'];
  private readonly smokeColors = ['#334155', '#475569', '#1e293b'];

  spawn(origin: NgxbEffectOrigin, options?: NgxbExplosionOptions): NgxbParticle[] {
    const scale = Math.max(0.1, options?.scale ?? 1);
    const colors = options?.colors?.length ? options.colors : this.defaultColors;
    const debrisCount = options?.debrisCount ?? 40;
    const includeSmoke = options?.includeSmoke ?? true;
    const particles: NgxbParticle[] = [];

    // 1. Billowing smoke (pushed first so bright fire renders on top)
    if (includeSmoke) {
      const smokeCount = Math.round(14 * scale);
      for (let i = 0; i < smokeCount; i++) {
        const offsetAngle = Math.random() * Math.PI * 2;
        const offsetDist = Math.random() * 18 * scale;
        const color = this.smokeColors[Math.floor(Math.random() * this.smokeColors.length)];
        particles.push(
          new NgxbSmokePlumeParticle(
            origin.x + Math.cos(offsetAngle) * offsetDist,
            origin.y + Math.sin(offsetAngle) * offsetDist,
            (10 + Math.random() * 12) * scale,
            color
          )
        );
      }
    }

    // 2. Core flash & shockwave ring
    particles.push(new NgxbFlashParticle(origin.x, origin.y, 75 * scale));
    particles.push(new NgxbBlastRingParticle(origin.x, origin.y, 115 * scale, colors[1] ?? colors[0]));

    // 3. High-velocity shrapnel streaks
    for (let i = 0; i < debrisCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (180 + Math.random() * 380) * scale;
      const color = colors[Math.floor(Math.random() * colors.length)];
      const thickness = (1.5 + Math.random() * 2.5) * Math.min(scale, 1.5);
      particles.push(new NgxbDebrisParticle(origin.x, origin.y, angle, speed, color, thickness));
    }

    return particles;
  }
}
