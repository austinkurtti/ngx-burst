import { effect, inject, Injectable, signal } from '@angular/core';
import { NgxbLocalStorageService, NgxbStorablePrimitive } from './local-storage.service';

export enum NgxbThemeSettings {
  Name = 'name',
  SyncWithBrowser = 'syncWithBrowser'
}

@Injectable({
  providedIn: 'root'
})
export class NgxbThemeService {
  private readonly localStorageService = inject(NgxbLocalStorageService);

  private readonly localStoragePrefix = 'theme';

  private themeOverride = false;

  readonly syncWithBrowser = signal(false);
  readonly theme = signal('light');

  get prefersReducedMotion(): boolean {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  constructor() {
    // Watch for any setting changes and re-apply theme
    effect(() => {
      // Only update local storage if this isn't a theme override
      if (!this.themeOverride) {
        this.updateSettingInLocalStorage(NgxbThemeSettings.SyncWithBrowser, this.syncWithBrowser());
        this.updateSettingInLocalStorage(NgxbThemeSettings.Name, this.theme());
      }

      this.applyTheme();
    });
  }

  init() {
    this.syncThemeSettingsWithLocalStorage();

    // Do first theme application
    this.applyTheme();
  }

  overrideTheme(theme: string): void {
    this.themeOverride = true;
    this.theme.set(theme);
  }

  removeThemeOverride(): void {
    this.themeOverride = false;
    this.syncThemeSettingsWithLocalStorage();
  }

  private readonly getStorageKey = (setting: NgxbThemeSettings): string => `${this.localStoragePrefix}_${setting}`;

  private syncThemeSettingsWithLocalStorage(): void {
    // Sync signals with local storage
    this.syncWithBrowser.set(this.localStorageService.getBoolean(this.getStorageKey(NgxbThemeSettings.SyncWithBrowser)) ?? false);
    this.theme.set(this.localStorageService.getString(this.getStorageKey(NgxbThemeSettings.Name)) ?? 'light');
  }

  private updateSettingInLocalStorage(setting: NgxbThemeSettings, value: NgxbStorablePrimitive): void {
    this.localStorageService.setItem(this.getStorageKey(setting), value);
  }

  private applyTheme(): void {
    if (this.syncWithBrowser()) {
      document.documentElement.setAttribute('data-theme', 'sync');
    } else {
      document.documentElement.setAttribute('data-theme', this.theme());
    }
  }
}
