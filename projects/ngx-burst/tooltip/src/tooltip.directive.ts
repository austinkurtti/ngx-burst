import { Directive, ElementRef, HostListener, OnDestroy, Renderer2, computed, inject, input } from '@angular/core';
import { Subscription, timer } from 'rxjs';
import { NgxbTooltipPosition } from './tooltip-position';

@Directive({
  selector: '[ngxbTooltip]',
  host: {
    'tabindex': '0',
    '[aria-describedby]': 'tooltipId()',
    '[style.anchorName]': '`--${tooltipId()}`',
  }
})
export class NgxbTooltipDirective implements OnDestroy {
  private readonly hostElement = inject(ElementRef);
  private readonly renderer = inject(Renderer2);

  private readonly unlisteners: (() => void)[] = [];
  // TODO - replace with configurable base size
  private readonly baseSizePx = 16 / 2;

  private tooltipEl: HTMLDivElement | null = null;
  private debounceSubscription: Subscription | null = null;

  protected readonly tooltipId = computed(() => `ngxb-tooltip-${crypto.randomUUID()}`);

  readonly tooltipContent = input.required<string>();
  readonly tooltipDelay = input(500);
  readonly tooltipEnabled = input(true);
  readonly tooltipPosition = input(NgxbTooltipPosition.top);

  @HostListener('mouseover')
  mouseover() {
    this.showTooltip();
  }

  @HostListener('focus')
  focus() {
    this.showTooltip();
  }

  ngOnDestroy(): void {
    this.hideTooltip();
  }

  private showTooltip(): void {
    // Prevent duplicate tooltips
    if (this.debounceSubscription || !this.tooltipEnabled()) {
      return;
    }

    this.debounceSubscription = timer(this.tooltipDelay()).subscribe(() => {
      // Create the tooltip element
      this.tooltipEl = this.renderer.createElement('div') as HTMLDivElement;
      this.tooltipEl.id = this.tooltipId();
      this.tooltipEl.role = 'tooltip';
      this.tooltipEl.textContent = this.tooltipContent();
      this.renderer.addClass(this.tooltipEl, 'ngxb-tooltip');
      this.renderer.setStyle(this.tooltipEl, 'position-anchor', `--${this.tooltipId()}`);

      // Render the tooltip by appending it now, that way it's rendered size can be used to better position it
      this.renderer.appendChild(this.hostElement.nativeElement.parentElement, this.tooltipEl);

      // Position tooltip relative to the host element
      const hostRect = this.hostElement.nativeElement.getBoundingClientRect();
      switch (this.tooltipPosition()) {
        case NgxbTooltipPosition.top:
          if ((hostRect.y - this.baseSizePx - this.tooltipEl.clientHeight) < 0) {
            this.positionBottom();
          } else {
            this.positionTop();
          }
          break;
        case NgxbTooltipPosition.right:
          if ((hostRect.x + hostRect.width + this.baseSizePx + this.tooltipEl.clientWidth) > document.body.clientWidth) {
            this.positionLeft();
          } else {
            this.positionRight();
          }
          break;
        case NgxbTooltipPosition.bottom:
          if ((hostRect.y + hostRect.height + this.baseSizePx + this.tooltipEl.clientHeight) > document.body.clientHeight) {
            this.positionTop();
          } else {
            this.positionBottom();
          }
          break;
        case NgxbTooltipPosition.left:
          if ((hostRect.x - this.baseSizePx - this.tooltipEl.clientWidth) < 0) {
            this.positionRight();
          } else {
            this.positionLeft();
          }
          break;
      }

      // Hide the tooltip once one of the hide events triggers
      this.hideListen();
    });

    // If there is a tooltipDelay, don't show the tooltip if any of the hide events trigger before the debounce finishes
    if (this.tooltipDelay() > 0) {
      this.hideListen();
    }
  }

  private readonly hideTooltip = (): void => {
    if (this.tooltipEl) {
      this.renderer.removeChild(this.hostElement.nativeElement.parentElement, this.tooltipEl);
      this.tooltipEl = null;
    }

    this.hideUnlisten();
    this.debounceSubscription?.unsubscribe();
    this.debounceSubscription = null;
  };

  private hideListen(): void {
    this.unlisteners.push(this.renderer.listen(this.hostElement.nativeElement, 'mouseout', this.hideTooltip));
    this.unlisteners.push(this.renderer.listen(this.hostElement.nativeElement, 'blur', this.hideTooltip));
    document.addEventListener('scroll', this.hideTooltip);
    window.addEventListener('resize', this.hideTooltip);
  }

  private hideUnlisten(): void {
    this.unlisteners.forEach(unlistener => unlistener());
    document.removeEventListener('scroll', this.hideTooltip);
    window.removeEventListener('resize', this.hideTooltip);
  }

  /**
   * ! IMPORTANT
   * In the below _position* methods, hostRect is retrieved right before positioning to get the
   * most up-to-date bounding client rectangle. Otherwise, any previous positioning that has been
   * performed may skew the viewport slightly and affect the height/width of the host element.
   */

  /** Position tooltip above the host */
  private positionTop(): void {
    this.renderer.addClass(this.tooltipEl, 'top');
  }

  /** Position tooltip to the right of the host */
  private positionRight(): void {
    this.renderer.addClass(this.tooltipEl, 'right');
  }

  /** Position tooltip below the host */
  private positionBottom(): void {
    this.renderer.addClass(this.tooltipEl, 'bottom');
  }

  /** Position tooltip to the left of the host */
  private positionLeft(): void {
    this.renderer.addClass(this.tooltipEl, 'left');
  }
}
