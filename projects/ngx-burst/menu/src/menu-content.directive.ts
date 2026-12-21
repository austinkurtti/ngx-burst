import { Directive, ElementRef, OnDestroy, OnInit, effect, inject, input } from '@angular/core';
import { NgxbMenuDirective } from './menu.directive';

@Directive({
  selector: '[ngxbMenuContent]',
  host: {
    'role': 'menu',
    '[id]': 'id()',
    '[aria-labelledby]': 'menuHost.id()',
    '[style.positionAnchor]': '`--${menuHost.id()}`'
  }
})
export class NgxbMenuContentDirective implements OnInit, OnDestroy {
  private readonly elementRef = inject(ElementRef);

  readonly menuHost = inject(NgxbMenuDirective);

  readonly id = input(`ngxb-menu-${crypto.randomUUID()}`);

  constructor() {
    effect(() => {
      this.menuHost.menuId.set(this.id());
    });
  }

  ngOnInit(): void {
    document.addEventListener('click', this.outsideClickListener);
    this.elementRef.nativeElement.addEventListener('focusin', this.focusInListener);
  }

  ngOnDestroy(): void {
    document.removeEventListener('click', this.outsideClickListener);
    this.elementRef.nativeElement.removeEventListener('focusin', this.focusInListener);
    this.elementRef.nativeElement.removeEventListener('focusout', this.focusOutListener);
  }

  private readonly outsideClickListener = (event: PointerEvent): void => {
    if (!this.elementRef.nativeElement.contains(event.target) && event.target && !this.menuHost.containsEventTarget(event.target)) {
      this.menuHost.close();
    }
  }

  private readonly focusInListener = (_event: FocusEvent): void => {
    this.elementRef.nativeElement.addEventListener('focusout', this.focusOutListener);
    this.elementRef.nativeElement.removeEventListener('focusin', this.focusInListener);
  };

  private readonly focusOutListener = (event: FocusEvent): void => {
    if (event.relatedTarget && !(event.currentTarget as HTMLElement).contains(event.relatedTarget as HTMLElement)) {
      this.menuHost.close();
    }
  };
}
