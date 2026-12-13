import { ApplicationRef, ComponentRef, EnvironmentInjector, Injectable, Injector, RendererFactory2, Type, createComponent, inject } from '@angular/core';
import { NgxbDialogSize } from './dialog-size';
import { NgxbDialogDirective } from './dialog.directive';

@Injectable({
  providedIn: 'root'
})
export class NgxbDialogService {
  private readonly appRef = inject(ApplicationRef);
  private readonly renderer = inject(RendererFactory2).createRenderer(null, null);

  private open = false;
  private dialogRef!: ComponentRef<NgxbDialogDirective>;
  private unlisteners = new Array<() => void>();
  private previousFocusedEl: HTMLElement | null = null;

  private get dialogEl(): HTMLDialogElement {
    let el = document.querySelector('#ngxb-dialog');
    if (!el) {
      el = this.renderer.createElement('dialog') as HTMLDialogElement;
      el.id = 'ngxb-dialog';
      this.renderer.appendChild(document.body, el);
    }
    return el as HTMLDialogElement;
  }

  private get tabbableEls(): HTMLElement[] {
    const tabbableSelectors = [
      'a:not([disabled])',
      'button:not([disabled])',
      'input:not([disabled])',
      '[tabindex]:not([disabled]):not([tabindex="-1"])'
    ];
    return Array.from(this.dialogEl.querySelectorAll(tabbableSelectors.join(', ')));
  }

  focusVisibleOnOpen = false;

  /**
   * Dynamically creates and shows a given dialog component.
   *
   * @param componentType Standalone dialog component.
   * @param size Dialog size.
   * @param allowSoftClose Choose to allow the dialog to be closed when the user clicks outside the dialog element.
   * @param elementInjector Optional injector that connects the dialog component to an ancestor's DI tree, allowing it to resolve the ancestor's providers.
   * @returns The dialog's ComponentRef
   */
  show<T extends NgxbDialogDirective>(componentType: Type<T>, size = NgxbDialogSize.medium, allowSoftClose = true, elementInjector?: Injector | undefined): ComponentRef<T> | null {
    // I refuse to allow more than one dialog open at once
    if (this.open) {
      return null;
    }

    this.previousFocusedEl = document.activeElement as HTMLElement;

    this.open = true;
    this.dialogEl.show();

    const createOptions: { environmentInjector: EnvironmentInjector, elementInjector?: Injector | undefined } = {
      environmentInjector: this.appRef.injector,
      elementInjector: elementInjector
    };
    const dialogRef = createComponent(componentType, createOptions);

    // Save component reference
    this.dialogRef = dialogRef;

    // Append component as child of root <dialog> element and register it for change detection
    this.renderer.appendChild(this.dialogEl, dialogRef.location.nativeElement);
    this.appRef.attachView(dialogRef.hostView);

    // Size the dialog
    this.renderer.addClass(this.dialogEl, NgxbDialogSize[size]);

    // Impose tab lock on the dialog
    this.unlisteners.push(this.renderer.listen(this.dialogEl, 'keydown', this.checkTabLock));

    // Dialogs can always be closed with escape key
    this.unlisteners.push(this.renderer.listen(this.dialogEl, 'keydown', this.checkEscape));
    // Conditionally allow dialog to be closed on an outside click
    if (allowSoftClose) {
      this.unlisteners.push(this.renderer.listen(this.dialogEl, 'click', this.checkOutsideClick));
    }

    return dialogRef;
  }

  close(refocusPrevious = false): void {
    if (!this.open) {
      return;
    }

    this.focusVisibleOnOpen = false;
    this.dialogRef.instance.closeCallback?.();

    // Destroy injected component
    this.dialogRef?.destroy();

    // Unlisten for events
    this.unlisteners.forEach(unlisten => unlisten());
    this.unlisteners = [];

    // Clean up root <dialog> element
    this.renderer.removeAttribute(this.dialogEl, 'class');
    this.dialogEl.close();
    this.open = false;

    if (refocusPrevious) {
      this.previousFocusedEl?.focus();
    }
  }

  initDialogFocus(): void {
    if (this.focusVisibleOnOpen && this.tabbableEls.length > 0) {
      // Immediately focus first tabbable element to preserve keyboard continuity
      this.tabbableEls[0].focus();
    } else {
      // Focus the dialog element to impose lock tab in the future
      this.dialogEl.focus();
    }
  }

  private readonly checkTabLock = (e: KeyboardEvent): void => {
    if (e.code === 'Tab' && this.tabbableEls.length) {
      if (e.shiftKey && (this.tabbableEls[0] === document.activeElement || this.dialogEl === document.activeElement)) {
        this.tabbableEls[this.tabbableEls.length - 1].focus();
        e.preventDefault();
      } else if (!e.shiftKey && this.tabbableEls[this.tabbableEls.length - 1] === document.activeElement) {
        this.tabbableEls[0].focus();
        e.preventDefault();
      }
    }
  };

  private readonly checkOutsideClick = (e: MouseEvent): void => {
    const dialogBounds = this.dialogRef.location.nativeElement.getBoundingClientRect();
    if (e.clientX < dialogBounds.left || e.clientX > dialogBounds.right || e.clientY < dialogBounds.top || e.clientY > dialogBounds.bottom) {
      this.close();
    }
  };

  private readonly checkEscape = (e: KeyboardEvent): void => {
    if (e.code === 'Escape') {
      this.close(true);
    }
  };
}
