import { AfterViewInit, Directive, ElementRef, inject } from '@angular/core';
import { NgxbDialogService } from './dialog.service';

@Directive({
  host: {
    'class': 'dialog-content'
  }
})
export class NgxbDialogDirective implements AfterViewInit {
  protected dialogService = inject(NgxbDialogService);

  elementRef = inject(ElementRef);

  closeCallback: (() => void) | null = null;

  ngAfterViewInit(): void {
    this.dialogService.initDialogFocus();
  }
}
