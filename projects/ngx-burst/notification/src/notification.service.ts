import { ApplicationRef, ComponentRef, createComponent, EnvironmentInjector, inject, Injectable } from '@angular/core';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import { NgxbNotification, NgxbNotificationType } from './notification';
import { NgxbNotificationContainerComponent } from './notification-container.component';

@Injectable({
  providedIn: 'root'
})
export class NgxbNotificationService {
  private readonly appRef = inject(ApplicationRef);

  private readonly defaultIcons: Record<NgxbNotificationType, IconProp> = {
    [NgxbNotificationType.info]: ['fas', 'circle-info'],
    [NgxbNotificationType.success]: ['fas', 'circle-check'],
    [NgxbNotificationType.error]: ['fas', 'circle-xmark']
  };

  private containerRef?: ComponentRef<NgxbNotificationContainerComponent>;
  private nextId = 0;

  show(
    message: string,
    type: NgxbNotificationType,
    durationMs = 7500,
    dismissable = false,
    customIcon?: IconProp
  ) {
    const container = this.ensureContainer();
    const id = ++this.nextId;

    const notification: NgxbNotification = {
      id,
      message,
      type,
      durationMs,
      dismissable,
      icon: customIcon ?? this.defaultIcons[type]
    };
    container.instance.add(notification);
  }

  private ensureContainer(): ComponentRef<NgxbNotificationContainerComponent> {
    if (!this.containerRef) {
      const createOptions: { environmentInjector: EnvironmentInjector } = {
        environmentInjector: this.appRef.injector
      };
      this.containerRef = createComponent(NgxbNotificationContainerComponent, createOptions);
      this.appRef.attachView(this.containerRef.hostView);
      document.body.appendChild(this.containerRef.location.nativeElement);
    }
    return this.containerRef;
  }
}
