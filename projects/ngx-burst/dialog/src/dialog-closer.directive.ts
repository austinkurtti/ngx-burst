import { Directive, inject } from '@angular/core';
import { NgxbDialogService } from './dialog.service';

@Directive({
  selector: '[ngxbDialogCloser]',
  host: {
    '(click)': 'closerClick()',
    '(keydown)': 'closerKeydown($event)'
  }
})
export class NgxbDialogCloserDirective {
  private readonly dialogService = inject(NgxbDialogService);

  closerClick() {
    this.dialogService.close();
  }

  closerKeydown(event: KeyboardEvent) {
    if (event.code === 'Space' || event.code === 'Enter' || event.code === 'NumpadEnter') {
      event.preventDefault();
      this.dialogService.close(true);
    }
  }
}
