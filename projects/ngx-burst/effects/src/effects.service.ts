import { isPlatformBrowser } from '@angular/common';
import { ApplicationRef, ComponentRef, createComponent, EnvironmentInjector, inject, Injectable, PLATFORM_ID } from '@angular/core';
import { NgxbEffectsContainerComponent } from './effects-container.component';
import { NGXB_EFFECT_HANDLERS, NgxbEffectHandler, NgxbEffectOrigin, NgxbEffectPayload } from './effects.models';
import { NgxbExplosionHandler, NgxbExplosionOptions } from './handlers/explosion.handler';
import { NgxbFireworksShowOptions } from './handlers/fireworks-show.handler';
import { NgxbFireworkOptions, NgxbFireworksHandler } from './handlers/fireworks.handler';
import { NgxbWaterRippleHandler, NgxbWaterRippleOptions } from './handlers/water-ripple.handler';
import { NGXB_EFFECTS_CONFIG } from './provide-effects';

@Injectable({
  providedIn: 'root'
})
export class NgxbEffectsService {
  private readonly appRef = inject(ApplicationRef);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly config = inject(NGXB_EFFECTS_CONFIG, { optional: true });
  private readonly injectedHandlers = inject(NGXB_EFFECT_HANDLERS, { optional: true }) ?? [];
  private readonly handlers = new Map<string, NgxbEffectHandler>();

  private containerRef?: ComponentRef<NgxbEffectsContainerComponent>;

  constructor() {
    const customHandlers = this.injectedHandlers.flat();
    // Register handlers for built-in effects, plus any overrides/additions
    [new NgxbExplosionHandler(), new NgxbFireworksHandler(), new NgxbWaterRippleHandler(), ...customHandlers].forEach(h => this.registerHandler(h));
  }

  registerHandler(handler: NgxbEffectHandler): void {
    this.handlers.set(handler.type, handler);
  }

  triggerExplosion(origin: NgxbEffectOrigin, options?: NgxbExplosionOptions, signal?: AbortSignal): Promise<void> {
    return this.trigger({
      type: 'explosion',
      origin,
      options
    }, signal);
  }

  triggerFireworks(origin: NgxbEffectOrigin, options?: NgxbFireworkOptions, signal?: AbortSignal): Promise<void> {
    return this.trigger({
      type: 'fireworks',
      origin,
      options
    }, signal);
  }

  async triggerFireworksShow(options?: NgxbFireworksShowOptions, signal?: AbortSignal): Promise<void> {
    if (signal?.aborted) {
      throw signal.reason ?? new DOMException('Fireworks show aborted.', 'AbortError');
    }

    if (!this.isBrowser || this.config?.disabled) {
      throw new Error('Effects are disabled or running outside the browser.');
    }

    const {
      count = 12,
      intervalMs = 200,
      xBounds = [0.33, 0.67],
      yBounds = [0.33, 0.67],
      ...fireworkOptions
    } = options ?? {};

    const mergedOptions: NgxbFireworkOptions = {
      launchFromBottom: true,
      showTrail: true,
      ...fireworkOptions
    };

    const launches: Promise<void>[] = [];

    for (let i = 0; i < count; i++) {
      // Wait between launches (first rocket launches after initial interval, matching interval(200))
      await this.delay(intervalMs, signal);

      const xMin = Math.floor(window.innerWidth * xBounds[0]);
      const xMax = Math.ceil(window.innerWidth * xBounds[1]);
      const yMin = Math.floor(window.innerHeight * yBounds[0]);
      const yMax = Math.ceil(window.innerHeight * yBounds[1]);

      const origin: NgxbEffectOrigin = {
        x: this.randomInt(xMin, xMax),
        y: this.randomInt(yMin, yMax)
      };

      // Pass the same signal so aborting stops pending delays AND clears already-launched rockets
      launches.push(this.triggerFireworks(origin, mergedOptions, signal));
    }

    await Promise.all(launches);
  }

  triggerWaterRipple(origin: NgxbEffectOrigin, options?: NgxbWaterRippleOptions, signal?: AbortSignal): Promise<void> {
    return this.trigger({
      type: 'ripple',
      origin,
      options
    }, signal);
  }

  trigger<T>(payload: NgxbEffectPayload<T>, signal?: AbortSignal): Promise<void> {
    if (payload.type === 'fireworks-show') {
      return this.triggerFireworksShow(payload.options as NgxbFireworksShowOptions | undefined, signal);
    }

    if (signal?.aborted) {
      return Promise.reject(signal.reason ?? new DOMException('Effect aborted.', 'AbortError'));
    }

    if (!this.isBrowser || this.config?.disabled) {
      return Promise.reject(new Error('Effects are disabled or running outside the browser.'));
    }

    const handler = this.handlers.get(payload.type);
    if (!handler) {
      const message = `No handler registered for effect type ${payload.type}.`;
      console.warn(`[NgxbEffectsService] ${message}`);
      return Promise.reject(new Error(message));
    }

    const container = this.ensureContainer();
    const particles = handler.spawn(payload.origin, payload.options);
    return container.instance.addParticles(particles, signal);
  }

  /** Cancels all effects running on screen. */
  cancelAll(): void {
    this.containerRef?.instance.cancelAll();
  }

  private ensureContainer(): ComponentRef<NgxbEffectsContainerComponent> {
    if (!this.containerRef) {
      const createOptions: { environmentInjector: EnvironmentInjector } = {
        environmentInjector: this.appRef.injector
      };
      this.containerRef = createComponent(NgxbEffectsContainerComponent, createOptions);
      this.appRef.attachView(this.containerRef.hostView);
      document.body.appendChild(this.containerRef.location.nativeElement);
    }
    return this.containerRef;
  }

  private delay(ms: number, signal?: AbortSignal): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      if (signal?.aborted) {
        reject(signal.reason ?? new DOMException('Effect aborted.', 'AbortError'));
        return;
      }

      const onAbort = () => {
        clearTimeout(timerId);
        reject(signal!.reason ?? new DOMException('Effect aborted.', 'AbortError'));
      };

      const timerId = window.setTimeout(() => {
        signal?.removeEventListener('abort', onAbort);
        resolve();
      }, ms);

      signal?.addEventListener('abort', onAbort, { once: true });
    });
  }

  private randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
}
