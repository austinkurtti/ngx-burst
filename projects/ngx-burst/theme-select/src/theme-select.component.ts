import { NgTemplateOutlet } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgxbThemeService } from '@austinkurtti/ngx-burst/core';
import { NgxbToggleComponent } from '@austinkurtti/ngx-burst/toggle';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';

@Component({
  selector: 'ngxb-theme-select',
  templateUrl: './theme-select.component.html',
  imports: [
    FaIconComponent,
    FormsModule,
    NgTemplateOutlet,
    NgxbToggleComponent
]
})
export class NgxbThemeSelectComponent {
  readonly themeService = inject(NgxbThemeService);
}
