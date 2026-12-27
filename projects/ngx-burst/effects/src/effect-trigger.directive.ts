import { afterNextRender, DestroyRef, Directive, ElementRef, inject, input, output } from '@angular/core';
import { NgxbEffectOrigin, NgxbEffectTriggerEvent } from './effects.models';
import { NgxbEffectsService } from './effects.service';

@Directive({
  selector: '[ngxbEffectTrigger]',
  host: {
    '(click)': 'onClick($event)',
  },
})
export class NgxbEffectTriggerDirective {
  private readonly destroyRef = inject(DestroyRef);
  private readonly effectsService = inject(NgxbEffectsService);
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);

  private readonly activeControllers = new Set<AbortController>();

  /** Effect type registered in NgxbEffectsService (e.g., 'fireworks') */
  readonly effectType = input.required<string>({ alias: 'ngxbEffectTrigger' });

  /** Optional configuration payload forwarded to the handler */
  readonly effectOptions = input<Record<string, unknown>>();

  /** When to fire the effect:
   * - 'click': Fires when the host element is clicked (default)
   * - 'reveal': Fires automatically after the directive renders into the DOM (e.g. inside a modal or `@if` block)
   */
  readonly triggerOn = input<NgxbEffectTriggerEvent>('click');

  /**
   * 'cursor' targets the exact click coordinates (falling back to element center on keyboard click).
   * 'element' always targets the center of the host element.
   */
  readonly originMode = input<'cursor' | 'element'>('cursor');

  /** Allows disabling the trigger conditionally without removing the directive */
  readonly disabled = input<boolean>(false);

  /** Emits when an effect finishes animating (does not emit if aborted due to destruction) */
  readonly effectFinished = output<void>();

  constructor() {
    this.destroyRef.onDestroy(() => {
      for (const controller of this.activeControllers) {
        controller.abort();
      }
      this.activeControllers.clear();
    });

    // Run after initial render so inputs are bound and getBoundingClientRect() has valid layout dimensions
    afterNextRender(() => {
      if (this.triggerOn() === 'reveal') {
        this.fire();
      }
    });
  }

  protected onClick(event: MouseEvent): void {
    if (this.triggerOn() !== 'click') return;
    this.fire(event);
  }

  private fire(event?: MouseEvent): void {
    if (this.disabled()) return;

    const controller = new AbortController();
    this.activeControllers.add(controller);

    const origin = this.resolveOrigin(event);

    this.effectsService
      .trigger(
        {
          type: this.effectType(),
          origin,
          options: this.effectOptions()
        },
        controller.signal
      )
      .then(() => {
        if (!controller.signal.aborted) {
          this.effectFinished.emit();
        }
      })
      .catch((error: unknown) => {
        // Ignore expected aborts (directive destroyed, reduced motion, or cancelAll); log unexpected errors
        if (error instanceof DOMException && error.name === 'AbortError') return;
      })
      .finally(() => {
        this.activeControllers.delete(controller);
      });
  }

  private resolveOrigin(event?: MouseEvent): NgxbEffectOrigin {
    // Keyboard-triggered click events have clientX === 0 and clientY === 0
    const isKeyboardClick = event !== undefined && event.detail === 0 && event.clientX === 0 && event.clientY === 0;

    // Without a pointer event ('reveal'), 'cursor' falls back to element center
    if (!event || this.originMode() === 'element' || isKeyboardClick) {
      const rect = this.elementRef.nativeElement.getBoundingClientRect();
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
