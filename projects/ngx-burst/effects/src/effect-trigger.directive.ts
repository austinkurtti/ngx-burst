import { Directive, ElementRef, inject, input } from '@angular/core';
import { NgxbEffectOrigin } from './effects.models';
import { NgxbEffectsService } from './effects.service';

// TODO - add option for triggering on click or on reveal
@Directive({
  selector: '[ngxbEffectTrigger]',
  host: {
    '(click)': 'onTrigger($event)',
  },
})
export class NgxbEffectTriggerDirective {
  private readonly _effectsService = inject(NgxbEffectsService);
  private readonly _elementRef = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Effect type registered in NgxbEffectsService (e.g., 'fireworks') */
  readonly effectType = input.required<string>({ alias: 'ngxbEffectTrigger' });

  /** Optional configuration payload forwarded to the handler */
  readonly effectOptions = input<Record<string, unknown>>(undefined, {
    alias: 'ngxbEffectOptions'
  });

  /**
   * 'cursor' targets the exact click coordinates (falling back to element center on keyboard click).
   * 'element' always targets the center of the host element.
   */
  readonly originMode = input<'cursor' | 'element'>('cursor', {
    alias: 'ngxbEffectOrigin'
  });

  /** Allows disabling the trigger conditionally without removing the directive */
  readonly disabled = input<boolean>(false, {
    alias: 'ngxbEffectDisabled'
  });

  protected onTrigger(event: MouseEvent): void {
    if (this.disabled()) return;

    const origin = this._resolveOrigin(event);
    this._effectsService.trigger({
      type: this.effectType(),
      origin,
      options: this.effectOptions()
    });
  }

  private _resolveOrigin(event: MouseEvent): NgxbEffectOrigin {
    // Keyboard-triggered click events have clientX === 0 and clientY === 0
    const isKeyboardClick = event.detail === 0 && event.clientX === 0 && event.clientY === 0;

    if (this.originMode() === 'element' || isKeyboardClick) {
      const rect = this._elementRef.nativeElement.getBoundingClientRect();
      return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
      };
    }

    return {
      x: event.clientX,
      y: event.clientY
    };
  }
}
