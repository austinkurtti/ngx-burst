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
  public message = input.required<string>();
  public type = input.required<NgxbNotificationType>();
  public dismissable = input(false);
  public icon = input.required<IconProp>();
  public dismiss = input<() => void>();

  public NotificationType = NgxbNotificationType;

  public buttonType: Record<NgxbNotificationType, NgxbButtonType> = {
    [NgxbNotificationType.info]: NgxbButtonType.primary,
    [NgxbNotificationType.success]: NgxbButtonType.positive,
    [NgxbNotificationType.error]: NgxbButtonType.negative
  };
}
