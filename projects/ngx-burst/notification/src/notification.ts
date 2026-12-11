import { IconProp } from '@fortawesome/fontawesome-svg-core';

export enum NgxbNotificationType {
  info,
  success,
  error
}

export interface NgxbNotification {
  id: number;
  message: string;
  type: NgxbNotificationType;
  durationMs: number;
  dismissable: boolean;
  icon: IconProp;
}
