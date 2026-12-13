import { Component, input } from '@angular/core';
import { NgxbButtonDirective, NgxbButtonType } from '@austinkurtti/ngx-burst/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import { NgxbNotificationType } from './notification';

@Component({
  selector: 'ngxb-notification',
  templateUrl: './notification.component.html',
  host: {
    '[class]': 'NotificationType[type()]'
  },
  imports: [
    FaIconComponent,
    NgxbButtonDirective
  ]
})
export class NgxbNotificationComponent {
  readonly message = input.required<string>();
  readonly type = input.required<NgxbNotificationType>();
  readonly dismissable = input(false);
  readonly icon = input.required<IconProp>();
  readonly dismiss = input<() => void>();

  readonly NotificationType = NgxbNotificationType;

  readonly buttonType: Record<NgxbNotificationType, NgxbButtonType> = {
    [NgxbNotificationType.info]: NgxbButtonType.primary,
    [NgxbNotificationType.success]: NgxbButtonType.positive,
    [NgxbNotificationType.error]: NgxbButtonType.negative
  };
}
