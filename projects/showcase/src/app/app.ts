import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgxbThemeService } from '@austinkurtti/ngx-burst';
import { NgxbAccordionContentDirective, NgxbAccordionGroupDirective, NgxbAccordionHeaderDirective } from '@austinkurtti/ngx-burst/accordion';
import { NgxbButtonDirective, NgxbButtonType } from '@austinkurtti/ngx-burst/button';
import { NgxbCheckboxComponent } from '@austinkurtti/ngx-burst/checkbox';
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
import { FireworksShowDialogComponent } from './fireworks-show-dialog/fireworks-show-dialog.component';

@Component({
  selector: 'app-root',
  styleUrl: './app.component.scss',
  templateUrl: './app.component.html',
  host: {
    'class': 'w-screen h-screen flex flex-col overflow-hidden'
  },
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
export class App implements OnInit {
  private readonly dialogService = inject(NgxbDialogService);
  private readonly effectsService = inject(NgxbEffectsService);
  private readonly iconLib = inject(FaIconLibrary);
  private readonly notificationService = inject(NgxbNotificationService);
  private readonly themeService = inject(NgxbThemeService);

  darkTheme = false;

  accordionFullCollapsible = true;
  accordionMultiExpandable = false;

  checkboxDisabledValue = true;

  dialogSize = NgxbDialogSize.minimal;
  dialogSizeOptions: NgxbSelectOption<NgxbDialogSize>[] = [
    { label: 'Minimal', value: NgxbDialogSize.minimal },
    { label: 'Small', value: NgxbDialogSize.small },
    { label: 'Medium', value: NgxbDialogSize.medium },
    { label: 'Large', value: NgxbDialogSize.large },
    { label: 'Fullscreen', value: NgxbDialogSize.fullscreen }
  ];

  effectOrigin: 'cursor' | 'element' = 'cursor';
  effectOriginOptions: NgxbSelectOption<'cursor' | 'element'>[] = [
    { label: 'Cursor', value: 'cursor' },
    { label: 'Element', value: 'element' }
  ];
  effectType: 'explosion' | 'fireworks' | 'ripple' = 'explosion';
  effectTypeOptions: NgxbSelectOption<'explosion' | 'fireworks' | 'ripple'>[] = [
    { label: 'Explosion', value: 'explosion' },
    { label: 'Fireworks', value: 'fireworks' },
    { label: 'Water Ripple', value: 'ripple' }
  ];

  menuPosition = NgxbMenuPosition.topStart;
  menuPositionOptions: NgxbSelectOption<NgxbMenuPosition>[] = [
    { label: 'Top Start', value: NgxbMenuPosition.topStart },
    { label: 'Top Center', value: NgxbMenuPosition.topCenter },
    { label: 'Top End', value: NgxbMenuPosition.topEnd },
    { label: 'Bottom Start', value: NgxbMenuPosition.bottomStart },
    { label: 'Bottom Center', value: NgxbMenuPosition.bottomCenter },
    { label: 'Bottom End', value: NgxbMenuPosition.bottomEnd }
  ];
  menuWidth = NgxbMenuWidth.auto;
  menuWidthOptions: NgxbSelectOption<NgxbMenuWidth>[] = [
    { label: 'Auto', value: NgxbMenuWidth.auto },
    { label: 'Padded', value: NgxbMenuWidth.padded },
    { label: 'Match Parent', value: NgxbMenuWidth.matchParent }
  ];

  notificationMessage = 'Notification message';
  notificationType = NgxbNotificationType.info;
  notificationDuration = 7500;
  notificationDismissable = false;
  notificationOptions: NgxbSelectOption<NgxbNotificationType>[] = [
    { label: 'Info', value: NgxbNotificationType.info },
    { label: 'Success', value: NgxbNotificationType.success },
    { label: 'Error', value: NgxbNotificationType.error }
  ];

  radioOptions: NgxbRadioOption<string>[] = [
    { label: 'First option', value: 'first' },
    { label: 'Second option', value: 'second' },
    { label: 'Third option', value: 'third' }
  ];
  radioDisabledValue = 'second';

  selectOptions: NgxbSelectOption<string>[] = [
    { label: 'First option', value: 'first' },
    { label: 'Second option', value: 'second' },
    { label: 'Third option', value: 'third' }
  ];
  selectDisabledValue = 'third';

  textValue = 'Lorem ipsum';
  toggleValue = true;

  tooltipEnabled = false;

  ButtonType = NgxbButtonType;
  DialogSize = NgxbDialogSize;
  MenuPosition = NgxbMenuPosition;
  MenuWidth = NgxbMenuWidth;
  TooltipPosition = NgxbTooltipPosition;

  ngOnInit(): void {
    this.iconLib.addIcons(faTriangleExclamation);
  }

  toggleTheme(): void {
    this.themeService.theme.set(this.darkTheme ? 'dark' : 'light');
  }

  dialogSizeChange(event: Event): void {
    this.dialogSize = parseInt((event.target as HTMLSelectElement).value);
  }

  openExampleDialog = (): void => {
    const dialogRef = this.dialogService.show(ExampleDialogComponent, this.dialogSize);
    if (dialogRef) {
      dialogRef.instance.closeCallback = () => {
        console.log('closeCallback - Dialog closed');
      }
    }
  }

  openFireworksShowDialog = (): void => {
    this.dialogService.show(FireworksShowDialogComponent, NgxbDialogSize.minimal);
  }

  demoEffect(effect: string): void {
    switch (effect) {
      case 'launched-fireworks':
        this.effectsService.triggerFireworks({ x: window.innerWidth / 2, y: window.innerHeight / 2 }, { launchFromBottom: true });
        break;
      case 'launched-fireworks-with-trail':
        this.effectsService.triggerFireworks({ x: window.innerWidth / 2, y: window.innerHeight / 2 }, { launchFromBottom: true, showTrail: true });
        break;
      case 'fireworks-show':
        this.effectsService.triggerFireworksShow();
        break;
    }
  }

  menuPositionChange(event: Event): void {
    this.menuPosition = parseInt((event.target as HTMLSelectElement).value);
  }

  menuWidthChange(event: Event): void {
    this.menuWidth = (event.target as HTMLSelectElement).value as NgxbMenuWidth;
  }

  showNotification(): void {
    this.notificationService.show(this.notificationMessage, this.notificationType, +this.notificationDuration, this.notificationDismissable);
  }

  alert(message: string) {
    window.alert(message);
  }
}
