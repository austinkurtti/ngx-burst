import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgxbAccordionContentDirective, NgxbAccordionGroupDirective, NgxbAccordionHeaderDirective } from '@austinkurtti/ngx-burst/accordion';
import { NgxbButtonDirective, NgxbButtonType } from '@austinkurtti/ngx-burst/button';
import { NgxbCheckboxComponent } from '@austinkurtti/ngx-burst/checkbox';
import { NgxbThemeService } from '@austinkurtti/ngx-burst/core';
import { NgxbDialogOpenerDirective, NgxbDialogService, NgxbDialogSize } from '@austinkurtti/ngx-burst/dialog';
import { NgxbEffectsService, NgxbEffectTriggerDirective } from '@austinkurtti/ngx-burst/effects';
import { NgxbMenuContentDirective, NgxbMenuDirective, NgxbMenuItemDirective, NgxbMenuPosition, NgxbMenuWidth } from '@austinkurtti/ngx-burst/menu';
import { NgxbNotificationService, NgxbNotificationType } from '@austinkurtti/ngx-burst/notification';
import { NgxbRadioGroupComponent, NgxbRadioOption } from '@austinkurtti/ngx-burst/radio';
import { NgxbSelectComponent, NgxbSelectOption } from '@austinkurtti/ngx-burst/select';
import { NgxbTextComponent } from '@austinkurtti/ngx-burst/text';
import { NgxbThemeSelectComponent } from '@austinkurtti/ngx-burst/theme-select';
import { NgxbToggleComponent } from '@austinkurtti/ngx-burst/toggle';
import { NgxbTooltipDirective, NgxbTooltipPosition } from '@austinkurtti/ngx-burst/tooltip';
import { FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { faTriangleExclamation } from '@fortawesome/free-solid-svg-icons';
import { ExampleDialogComponent } from './example-dialog/example-dialog.component';

@Component({
  selector: 'app-root',
  styleUrl: './app.component.scss',
  templateUrl: './app.component.html',
  imports: [
    FormsModule,
    NgxbAccordionContentDirective,
    NgxbAccordionGroupDirective,
    NgxbAccordionHeaderDirective,
    NgxbButtonDirective,
    NgxbCheckboxComponent,
    NgxbDialogOpenerDirective,
    NgxbEffectTriggerDirective,
    NgxbMenuContentDirective,
    NgxbMenuDirective,
    NgxbMenuItemDirective,
    NgxbRadioGroupComponent,
    NgxbSelectComponent,
    NgxbTextComponent,
    NgxbThemeSelectComponent,
    NgxbToggleComponent,
    NgxbTooltipDirective
  ]
})
export class AppComponent {
  public darkTheme = false;

  public accordionFullCollapsible = true;
  public accordionMultiExpandable = false;
  public checkboxDisabledValue = true;
  public dialogSize = NgxbDialogSize.minimal;
  public dialogSizeOptions: NgxbSelectOption<NgxbDialogSize>[] = [
    { label: 'Minimal', value: NgxbDialogSize.minimal },
    { label: 'Small', value: NgxbDialogSize.small },
    { label: 'Medium', value: NgxbDialogSize.medium },
    { label: 'Large', value: NgxbDialogSize.large },
    { label: 'Fullscreen', value: NgxbDialogSize.fullscreen }
  ];
  public effectOrigin: 'cursor' | 'element' = 'cursor';
  public effectOriginOptions: NgxbSelectOption<'cursor' | 'element'>[] = [
    { label: 'Cursor', value: 'cursor' },
    { label: 'Element', value: 'element' }
  ];
  public effectType: 'explosion' | 'fireworks' | 'ripple' = 'explosion';
  public effectTypeOptions: NgxbSelectOption<'explosion' | 'fireworks' | 'ripple'>[] = [
    { label: 'Explosion', value: 'explosion' },
    { label: 'Fireworks', value: 'fireworks' },
    { label: 'Water Ripple', value: 'ripple' }
  ];
  public menuPosition = NgxbMenuPosition.topStart;
  public menuPositionOptions: NgxbSelectOption<NgxbMenuPosition>[] = [
    { label: 'Top Start', value: NgxbMenuPosition.topStart },
    { label: 'Top End', value: NgxbMenuPosition.topEnd },
    { label: 'Bottom Start', value: NgxbMenuPosition.bottomStart },
    { label: 'Bottom End', value: NgxbMenuPosition.bottomEnd }
  ];
  public menuWidth = NgxbMenuWidth.auto;
  public menuWidthOptions: NgxbSelectOption<NgxbMenuWidth>[] = [
    { label: 'Auto', value: NgxbMenuWidth.auto },
    { label: 'Padded', value: NgxbMenuWidth.padded },
    { label: 'Match Parent', value: NgxbMenuWidth.matchParent },
    { label: 'Quarter', value: NgxbMenuWidth.quarter },
    { label: 'Third', value: NgxbMenuWidth.third },
    { label: 'Half', value: NgxbMenuWidth.half },
    { label: 'Three Quarters', value: NgxbMenuWidth.threeQuarters },
    { label: 'Full', value: NgxbMenuWidth.full }
  ];
  public notificationMessage = 'Notification message';
  public notificationType = NgxbNotificationType.info;
  public notificationDuration = 7500;
  public notificationDismissable = false;
  public notificationOptions: NgxbSelectOption<NgxbNotificationType>[] = [
    { label: 'Info', value: NgxbNotificationType.info },
    { label: 'Success', value: NgxbNotificationType.success },
    { label: 'Error', value: NgxbNotificationType.error }
  ];
  public radioOptions: NgxbRadioOption<string>[] = [
    { label: 'First option', value: 'first' },
    { label: 'Second option', value: 'second' },
    { label: 'Third option', value: 'third' }
  ];
  public radioDisabledValue = 'second';
  public selectOptions: NgxbSelectOption<string>[] = [
    { label: 'First option', value: 'first' },
    { label: 'Second option', value: 'second' },
    { label: 'Third option', value: 'third' }
  ];
  public selectDisabledValue = 'third';
  public textValue = 'Lorem ipsum';
  public toggleValue = true;
  public tooltipEnabled = false;

  public ButtonType = NgxbButtonType;
  public DialogSize = NgxbDialogSize;
  public MenuPosition = NgxbMenuPosition;
  public MenuWidth = NgxbMenuWidth;
  public TooltipPosition = NgxbTooltipPosition;

  private _dialogService = inject(NgxbDialogService);
  private _effectsService = inject(NgxbEffectsService);
  private _iconLib = inject(FaIconLibrary);
  private _notificationService = inject(NgxbNotificationService);
  private _themeService = inject(NgxbThemeService);

  public ngOnInit(): void {
    this._iconLib.addIcons(faTriangleExclamation);
  }

  public toggleTheme(): void {
    this._themeService.theme.set(this.darkTheme ? 'dark' : 'light');
  }

  public dialogSizeChange(event: Event): void {
    this.dialogSize = parseInt((<HTMLSelectElement>(event.target)).value);
  }

  public openDialog = (): void => {
    const dialogRef = this._dialogService.show(ExampleDialogComponent, this.dialogSize);
    if (dialogRef) {
      dialogRef.instance.closeCallback = () => {
        console.log('closeCallback - Dialog closed');
      }
    }
  }

  public demoEffect(effect: string): void {
    switch (effect) {
      case 'launched-fireworks':
        this._effectsService.triggerFireworks({ x: window.innerWidth / 2, y: window.innerHeight / 2 }, { launchFromBottom: true });
        break;
      case 'launched-fireworks-with-trail':
        this._effectsService.triggerFireworks({ x: window.innerWidth / 2, y: window.innerHeight / 2 }, { launchFromBottom: true, showTrail: true });
        break;
    }
  }

  public menuPositionChange(event: Event): void {
    this.menuPosition = parseInt((<HTMLSelectElement>(event.target)).value);
  }

  public menuWidthChange(event: Event): void {
    this.menuWidth = <NgxbMenuWidth>(<HTMLSelectElement>(event.target)).value;
  }

  public showNotification(): void {
    this._notificationService.show(this.notificationMessage, this.notificationType, +this.notificationDuration, this.notificationDismissable);
  }

  public alert(message: string) {
    window.alert(message);
  }
}
