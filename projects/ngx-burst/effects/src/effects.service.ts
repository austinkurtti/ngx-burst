import { isPlatformBrowser } from '@angular/common';
import { ApplicationRef, ComponentRef, createComponent, EnvironmentInjector, inject, Injectable, PLATFORM_ID } from '@angular/core';
import { NgxbEffectsContainerComponent } from './effects-container.component';
import { NGXB_EFFECT_HANDLERS, NgxbEffectHandler, NgxbEffectOrigin, NgxbEffectPayload } from './effects.models';
import { NgxbExplosionHandler, NgxbExplosionOptions } from './handlers/explosion.handler';
import { NgxbFireworkOptions, NgxbFireworksHandler } from './handlers/fireworks.handler';
import { NgxbWaterRippleHandler, NgxbWaterRippleOptions } from './handlers/water-ripple.handler';
import { NGXB_EFFECTS_CONFIG } from './provide-effects';

@Injectable({
  providedIn: 'root'
})
export class NgxbEffectsService {
  private readonly _appRef = inject(ApplicationRef);
  private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly _config = inject(NGXB_EFFECTS_CONFIG, { optional: true });
  private readonly _injectedHandlers = inject(NGXB_EFFECT_HANDLERS, { optional: true }) ?? [];
  private readonly _handlers = new Map<string, NgxbEffectHandler>();

  private _containerRef?: ComponentRef<NgxbEffectsContainerComponent>;

  constructor() {
    const customHandlers = this._injectedHandlers.flat();
    // Register handlers for built-in effects, plus any overrides/additions
    [new NgxbExplosionHandler(), new NgxbFireworksHandler(), new NgxbWaterRippleHandler(), ...customHandlers].forEach(h => this.registerHandler(h));
  }

  public registerHandler(handler: NgxbEffectHandler): void {
    this._handlers.set(handler.type, handler);
  }

  public triggerExplosion(origin: NgxbEffectOrigin, options?: NgxbExplosionOptions) {
    this.trigger({
      type: 'explosion',
      origin,
      options
    });
  }

  public triggerFireworks(origin: NgxbEffectOrigin, options?: NgxbFireworkOptions) {
    this.trigger({
      type: 'fireworks',
      origin,
      options
    });
  }

  public triggerWaterRipple(origin: NgxbEffectOrigin, options?: NgxbWaterRippleOptions) {
    this.trigger({
      type: 'ripple',
      origin,
      options
    });
  }

  public trigger<T>(payload: NgxbEffectPayload<T>): void {
    if (!this._isBrowser || this._config?.disabled) return;

    const handler = this._handlers.get(payload.type);
    if (!handler) {
      console.warn(`[NgxbEffectsService] No handler registered for effect type ${payload.type}.`);
      return;
    }

    const container = this._ensureContainer();
    const particles = handler.spawn(payload.origin, payload.options);
    container.instance.addParticles(particles);
  }

  private _ensureContainer(): ComponentRef<NgxbEffectsContainerComponent> {
    if (!this._containerRef) {
      const createOptions: { environmentInjector: EnvironmentInjector } = {
        environmentInjector: this._appRef.injector
      };
      this._containerRef = createComponent(NgxbEffectsContainerComponent, createOptions);
      this._appRef.attachView(this._containerRef.hostView);
      document.body.appendChild(this._containerRef.location.nativeElement);
    }
    return this._containerRef;
  }
}
