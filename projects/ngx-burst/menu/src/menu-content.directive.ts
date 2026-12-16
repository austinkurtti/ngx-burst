import { Directive, ElementRef, OnDestroy, OnInit, inject } from '@angular/core';
import { NgxbMenuDirective } from './menu.directive';

@Directive({
  selector: '[ngxbMenuContent]',
  host: {
    'role': 'menu',
    '[id]': 'menu.menuId()',
    '[style.position]': '"absolute"',
    '[aria-labelledby]': 'menu.triggerId()'
  }
})
export class NgxbMenuContentDirective implements OnInit, OnDestroy {
  private readonly elementRef = inject(ElementRef);

  readonly menu = inject(NgxbMenuDirective);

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
    if (!this.elementRef.nativeElement.contains(event.target) && event.target && !this.menu.containsEventTarget(event.target)) {
      this.menu.close();
    }
  }

  private readonly focusInListener = (_event: FocusEvent): void => {
    this.elementRef.nativeElement.addEventListener('focusout', this.focusOutListener);
    this.elementRef.nativeElement.removeEventListener('focusin', this.focusInListener);
  };

  private readonly focusOutListener = (event: FocusEvent): void => {
    if (event.relatedTarget && !(event.currentTarget as HTMLElement).contains(event.relatedTarget as HTMLElement)) {
      this.menu.close();
    }
  };
}
