import { EnvironmentProviders, InjectionToken, makeEnvironmentProviders, Type } from '@angular/core';
import { NGXB_EFFECT_HANDLERS, NgxbEffectHandler } from './effects.models';

export interface NgxbEffectsConfig {
  /**
   * Custom effect handler instances or injectable classes
   */
  handlers?: Array<NgxbEffectHandler | Type<NgxbEffectHandler>>;
  /**
   * Global defaults applied when options are omitted
   */
  defaultColors?: string[];
  /**
   * Disable all effects globally (useful for feature flags or testing)
   */
  disabled?: boolean;
}

export const NGXB_EFFECTS_CONFIG = new InjectionToken<NgxbEffectsConfig>('NGXB_EFFECTS_CONFIG');

export function provideNgxBurstEffects(config: NgxbEffectsConfig = {}): EnvironmentProviders {
  const handlerProviders = (config.handlers ?? []).map(handler => {
    // Support passing either a pre-built instance (`new CustomHandler()`)
    // or an injectable class (`CustomHandler`) that can use `inject()`
    if (typeof handler === 'function') {
      return {
        provide: NGXB_EFFECT_HANDLERS,
        useClass: handler,
        multi: true
      };
    }
    return {
      provide: NGXB_EFFECT_HANDLERS,
      useValue: handler,
      multi: true
    };
  });

  return makeEnvironmentProviders([
    { provide: NGXB_EFFECTS_CONFIG, useValue: config },
    ...handlerProviders
  ]);
}
