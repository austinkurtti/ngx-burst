import { Component } from '@angular/core';
import { NgxbButtonDirective, NgxbButtonType } from '@austinkurtti/ngx-burst/button';
import { NgxbDialogActionsDirective, NgxbDialogBodyDirective, NgxbDialogCloserDirective, NgxbDialogDirective, NgxbDialogHeaderDirective } from '@austinkurtti/ngx-burst/dialog';
import { NgxbEffectTriggerDirective } from '@austinkurtti/ngx-burst/effects';

@Component({
  selector: 'app-fireworks-show-dialog',
  templateUrl: './fireworks-show-dialog.component.html',
  imports: [
    NgxbButtonDirective,
    NgxbDialogActionsDirective,
    NgxbDialogBodyDirective,
    NgxbDialogCloserDirective,
    NgxbDialogHeaderDirective,
    NgxbEffectTriggerDirective
  ]
})
export class FireworksShowDialogComponent extends NgxbDialogDirective {
  buttonType = NgxbButtonType.primary;
}
