import { Directive, ElementRef, Renderer2, TemplateRef, ViewContainerRef, computed, contentChild, inject, input, output, signal } from '@angular/core';
import { NgxbMenuPosition, NgxbMenuWidth } from './menu-settings';

const BODY_TAG_NAME = 'BODY';

@Directive({
  selector: '[ngxbMenu]',
  exportAs: 'ngxbMenu',
  host: {
    'tabindex': '0',
    'class': 'menu-host',
    '[id]': 'triggerId()',
    'aria-haspopup': 'true',
    '[aria-expanded]': 'isOpen()',
    '[aria-controls]': 'menuId()',
    '(click)': 'hostClick($event)',
    '(keydown)': 'hostKeydown($event)'
  }
})
export class NgxbMenuDirective {
  private readonly elementRef = inject(ElementRef);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly renderer = inject(Renderer2);

  private readonly isOpenState = signal(false);

  // TODO - probably add more to this
  private readonly focusableSelectors = ['[ngxbmenuitem]:not(.disabled)'];

  private menuEl: unknown;

  readonly triggerId = computed(() => `ngxb-menu-trigger-${crypto.randomUUID()}`);
  readonly menuId = computed(() => `ngxb-menu-${crypto.randomUUID()}`);
  readonly menuPosition = input(NgxbMenuPosition.bottomEnd);
  readonly menuWidth = input(NgxbMenuWidth.auto);

  /**
   * A little clunky to need a <ng-template> wrapping an element using ngxbMenuContent. But this does bring the advantage
   * of the menu content not being a direct child of the menu host, meaning there is no style cascade. The menu content
   * does not need to worry about inherting unwanted styles from a the host, and the host doesn't need to worry about
   * having hover styles activated by the content (which would put the responsibility on the implementer to negate that).
   * 
   * TODO
   * Could look into possibly changing this to a direct <ng-template> element with ngxbMenuContent attached to it, then
   * inserting and managing a wrapper div around the template content.
   */
  readonly menuContent = contentChild('menuContent', { read: TemplateRef });

  readonly isOpenChanged = output<boolean>();

  readonly isOpen = computed(() => this.isOpenState());

  hostClick(_event: PointerEvent): void {
    if (this.isOpenState()) {
      this.close();
    } else {
      // Only open the menu after the entire click event loop finishes
      // menu-content.directive attaches it's _outsideClickListener to the document, which will execute last in the event
      // This allows any currently open menu to close first and prevents the view from jolting around as menus simultaneously calcuate their sizes
      setTimeout(() => {
        this.open();
      }, 0);
    }
  }

  hostKeydown(event: KeyboardEvent): void {
    if (event.code === 'ArrowDown' || event.code === 'Space' || event.code === 'Enter' || event.code === 'NumpadEnter') {
      event.preventDefault();
      this.open();
      this.focusNext();
    }
  }

  open = (): void => {
    if (this.isOpenState() || this.menuContent() === undefined) {
      return;
    }

    const menu = this.viewContainerRef.createEmbeddedView(this.menuContent()!);
    // Give menu components a complete cycle to settle their views and bindings before calculating positioning
    menu.detectChanges();

    // Size the menu - this must be done before positioning
    const hostRect = this.elementRef.nativeElement.getBoundingClientRect();
    const menuEl = menu.rootNodes[0];
    this.menuEl = menuEl;
    if (this.menuWidth() === NgxbMenuWidth.matchParent) {
      this.renderer.setStyle(menuEl, 'width', `${hostRect.width}px`);
    } else {
      this.renderer.setAttribute(menuEl, 'menu-width', this.menuWidth());
    }

    // Position the menu
    if (this.positionedAt(NgxbMenuPosition.topStart) || this.positionedAt(NgxbMenuPosition.topEnd)) {
      if (menuEl.clientHeight > hostRect.top) {
        this.positionBottom(menuEl);
      } else {
        this.positionTop(menuEl);
      }
    } else if (this.positionedAt(NgxbMenuPosition.bottomStart) || this.positionedAt(NgxbMenuPosition.bottomEnd)) {
      if (menuEl.clientHeight > (document.body.clientHeight - hostRect.bottom)) {
        this.positionTop(menuEl);
      } else {
        this.positionBottom(menuEl);
      }
    }
    if (this.positionedAt(NgxbMenuPosition.topEnd) || this.positionedAt(NgxbMenuPosition.bottomEnd)) {
      if (menuEl.clientWidth > hostRect.right) {
        this.positionStart(menuEl);
      } else {
        this.positionEnd(menuEl);
      }
    } else if (this.positionedAt(NgxbMenuPosition.topStart) || this.positionedAt(NgxbMenuPosition.bottomStart)) {
      if (menuEl.clientWidth > (document.body.clientWidth - hostRect.left)) {
        this.positionEnd(menuEl);
      } else {
        this.positionStart(menuEl);
      }
    }

    this.isOpenState.set(true);
    this.isOpenChanged.emit(this.isOpen());
  };

  close = (refocusHost = false): void => {
    this.menuEl = null;
    this.viewContainerRef.clear();
    this.isOpenState.set(false);
    this.isOpenChanged.emit(this.isOpen());

    if (refocusHost) {
      this.elementRef.nativeElement.focus();
    }
  };

  containsEventTarget = (target: EventTarget): boolean => this.elementRef.nativeElement.contains(target);

  focusNext = (forwards = true): void => {
    const focusableElements: HTMLElement[] = Array.from((this.menuEl as HTMLElement).querySelectorAll(this.focusableSelectors.join(', ')));
    if (focusableElements.length === 0) {
      return;
    }

    const focusedFocusableElIndex = focusableElements.findIndex(e => e === document.activeElement);
    if (focusedFocusableElIndex === -1) {
      focusableElements[0].focus();
    } else {
      let nextFocusableElIndex = focusedFocusableElIndex + (forwards ? 1 : -1);
      if (nextFocusableElIndex === focusableElements.length) {
        nextFocusableElIndex = 0;
      } else if (nextFocusableElIndex === -1) {
        nextFocusableElIndex = focusableElements.length - 1;
      }
      focusableElements[nextFocusableElIndex].focus();
    }
  }

  private readonly positionedAt = (position: NgxbMenuPosition): boolean => (this.menuPosition() & position) !== 0;

  /**
   * ! IMPORTANT
   * In the below _position* methods, hostRect is retrieved right before positioning to get the
   * most up-to-date bounding client rectangle. Otherwise, any previous positioning that has been
   * performed may skew the viewport slightly and affect the height/width of the host element.
   */

  private positionTop(menuEl: HTMLElement): void {
    const hostRect = this.elementRef.nativeElement.getBoundingClientRect();
    const offsetParent = this.elementRef.nativeElement.offsetParent;
    const offsetParentRect = offsetParent.getBoundingClientRect();
    const topValue = offsetParent.tagName === BODY_TAG_NAME
      ? hostRect.top - menuEl.clientHeight + window.scrollY
      : (menuEl.clientHeight - (hostRect.top - offsetParentRect.top)) * -1;
    this.renderer.setStyle(menuEl, 'top', `${topValue}px`);
  }

  private positionEnd(menuEl: HTMLElement): void {
    const hostRect = this.elementRef.nativeElement.getBoundingClientRect();
    const offsetParent = this.elementRef.nativeElement.offsetParent.tagName;
    let leftValue = offsetParent === BODY_TAG_NAME
      ? hostRect.x + hostRect.width - menuEl.clientWidth
      : hostRect.width - menuEl.clientWidth;
    leftValue = leftValue < 0 ? 0 : leftValue;
    this.renderer.setStyle(menuEl, 'left', `${leftValue}px`);
  }

  private positionBottom(menuEl: HTMLElement): void {
    const hostRect = this.elementRef.nativeElement.getBoundingClientRect();
    const offsetParent = this.elementRef.nativeElement.offsetParent;
    const offsetParentRect = offsetParent.getBoundingClientRect();
    const topValue = offsetParent.tagName === BODY_TAG_NAME
      ? hostRect.bottom + window.scrollY
      : hostRect.height + (hostRect.top - offsetParentRect.top);
    this.renderer.setStyle(menuEl, 'top', `${topValue}px`);
  }

  private positionStart(menuEl: HTMLElement): void {
    const hostRect = this.elementRef.nativeElement.getBoundingClientRect();
    const offsetParent = this.elementRef.nativeElement.offsetParent.tagName;
    let leftValue = offsetParent === BODY_TAG_NAME
      ? hostRect.left
      : 0;
    leftValue = leftValue + menuEl.clientWidth > document.body.clientWidth ? document.body.clientWidth - menuEl.clientWidth : leftValue;
    this.renderer.setStyle(menuEl, 'left', `${leftValue}px`);
  }
}
