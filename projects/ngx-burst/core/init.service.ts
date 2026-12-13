import { inject, Injectable } from '@angular/core';
import { FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { faCircle as farCircle, faCircleDot as farCircleDot, faSquare as farSquare } from '@fortawesome/free-regular-svg-icons';
import { faCaretDown as fasCaretDown, faCheck as fasCheck, faCheckSquare as fasCheckSquare, faCircleCheck as fasCircleCheck, faCircleInfo as fasCircleInfo, faCircleXmark as fasCircleXmark, faQuestionCircle as fasQuestionCircle, faXmark as fasXmark } from '@fortawesome/free-solid-svg-icons';
import { NgxbThemeService } from './theme.service';

@Injectable({
  providedIn: 'root'
})
export class NgxbInitService {
  private readonly iconLib = inject(FaIconLibrary);
  private readonly themeService = inject(NgxbThemeService);

  init() {
    this.themeService.init();
    this.iconLib.addIcons(
      // Regular
      farCircle,
      farCircleDot,
      farSquare,

      // Solid
      fasCaretDown,
      fasCheck,
      fasCheckSquare,
      fasCircleCheck,
      fasCircleInfo,
      fasCircleXmark,
      fasQuestionCircle,
      fasXmark
    );
  }
}
