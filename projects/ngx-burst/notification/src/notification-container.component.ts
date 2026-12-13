import { Component, signal } from '@angular/core';
import { take, timer } from 'rxjs';
import { NgxbNotification } from './notification';
import { NgxbNotificationComponent } from './notification.component';

// TODO - don't expand non-dismissable notifications when a dismissable one appears
@Component({
  selector: 'ngxb-notification-container',
  templateUrl: './notification-container.component.html',
  imports: [
    NgxbNotificationComponent
  ]
})
export class NgxbNotificationContainerComponent {
  protected readonly notifications = signal<NgxbNotification[]>([]);

  add(notification: NgxbNotification): void {
    this.notifications.update(list => [...list, notification]);
    if (notification.durationMs > 0) {
      timer(notification.durationMs).pipe(take(1)).subscribe(() => {
        this.remove(notification.id);
      });
    }
  }

  remove(id: number): void {
    this.notifications.update(list => list.filter(n => n.id !== id));
  }
}
