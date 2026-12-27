import { InjectionToken } from '@angular/core';

export type NgxbEffectTriggerEvent = 'click' | 'reveal';

export interface NgxbEffectOrigin {
  x: number; // viewport clientX
  y: number; // viewport clientY
}

export type NgxbParticleEmitter = (particles: NgxbParticle[]) => void;

export interface NgxbParticle {
  /**
   * Updates particle data
   *
   * @param dt Time delta
   * @param emit Emitter to spawn additional particles after this particle has expired
   * @returns {boolean} Whether or not the particle has expired
   */
  update(dt: number, emit: NgxbParticleEmitter): boolean;
  draw(ctx: CanvasRenderingContext2D): void;
}

export interface NgxbEffectPayload<T = Record<string, unknown>> {
  type: string;
  origin: NgxbEffectOrigin;
  options?: T;
}

export interface NgxbEffectHandler<T = unknown> {
  readonly type: string;
  /**
   * Initializes effect particles
   *
   * @param origin X/Y coordinates at which the effect will originate
   * @param options Additionl effect options
   * @returns Effect particles
   */
  spawn(origin: NgxbEffectOrigin, options?: T): NgxbParticle[];
}

export const NGXB_EFFECT_HANDLERS = new InjectionToken<NgxbEffectHandler[]>('NGXB_EFFECT_HANDLERS');
