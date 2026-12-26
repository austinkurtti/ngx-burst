import { isPlatformBrowser } from '@angular/common';
import { ApplicationRef, ComponentRef, createComponent, EnvironmentInjector, inject, Injectable, PLATFORM_ID } from '@angular/core';
import { NgxbEffectsContainerComponent } from './effects-container.component';
import { NGXB_EFFECT_HANDLERS, NgxbEffectHandler, NgxbEffectOrigin, NgxbEffectPayload } from './effects.models';
import { NgxbExplosionHandler, NgxbExplosionOptions } from './handlers/explosion.handler';
import { NgxbFireworkOptions, NgxbFireworksHandler } from './handlers/fireworks.handler';
import { NgxbWaterRippleHandler, NgxbWaterRippleOptions } from './handlers/water-ripple.handler';
import { NGXB_EFFECTS_CONFIG } from './provide-effects';

// TODO - make effects return promises so users can choose to wait for effects to finish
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

  triggerExplosion(origin: NgxbEffectOrigin, options?: NgxbExplosionOptions): Promise<void> {
    return this.trigger({
      type: 'explosion',
      origin,
      options
    });
  }

  triggerFireworks(origin: NgxbEffectOrigin, options?: NgxbFireworkOptions): Promise<void> {
    return this.trigger({
      type: 'fireworks',
      origin,
      options
    });
  }

  triggerWaterRipple(origin: NgxbEffectOrigin, options?: NgxbWaterRippleOptions): Promise<void> {
    return this.trigger({
      type: 'ripple',
      origin,
      options
    });
  }

  trigger<T>(payload: NgxbEffectPayload<T>): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      if (!this.isBrowser || this.config?.disabled){
        reject();
        return;
      }

      const handler = this.handlers.get(payload.type);
      if (!handler) {
        console.warn(`[NgxbEffectsService] No handler registered for effect type ${payload.type}.`);
        reject();
        return;
      }

      const container = this.ensureContainer();
      const particles = handler.spawn(payload.origin, payload.options);
      container.instance.addParticles(particles).then(
        () => { resolve(); },
        () => { reject(); }
      );
    });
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
}
