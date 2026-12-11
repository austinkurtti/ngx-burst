import { ApplicationRef, ComponentRef, createComponent, EnvironmentInjector, inject, Injectable } from '@angular/core';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import { NgxbNotification, NgxbNotificationType } from './notification';
import { NgxbNotificationContainerComponent } from './notification-container.component';

@Injectable({
  providedIn: 'root'
})
export class NgxbNotificationService {
  private _appRef = inject(ApplicationRef);
  private _containerRef?: ComponentRef<NgxbNotificationContainerComponent>;
  private _nextId = 0;
  private _defaultIcons: Record<NgxbNotificationType, IconProp> = {
    [NgxbNotificationType.info]: ['fas', 'circle-info'],
    [NgxbNotificationType.success]: ['fas', 'circle-check'],
    [NgxbNotificationType.error]: ['fas', 'circle-xmark']
  };

  public show(
    message: string,
    type: NgxbNotificationType,
    durationMs = 7500,
    dismissable = false,
    customIcon?: IconProp
  ) {
    const container = this._ensureContainer();
    const id = ++this._nextId;

    const notification: NgxbNotification = {
      id,
      message,
      type,
      durationMs,
      dismissable,
      icon: customIcon ?? this._defaultIcons[type]
    };
    container.instance.add(notification);
  }

  private _ensureContainer(): ComponentRef<NgxbNotificationContainerComponent> {
    if (!this._containerRef) {
      const createOptions: { environmentInjector: EnvironmentInjector } = {
        environmentInjector: this._appRef.injector
      };
      this._containerRef = createComponent(NgxbNotificationContainerComponent, createOptions);
      this._appRef.attachView(this._containerRef.hostView);
      document.body.appendChild(this._containerRef.location.nativeElement);
    }
    return this._containerRef;
  }
}
