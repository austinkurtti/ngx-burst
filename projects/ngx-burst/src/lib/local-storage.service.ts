import { DOCUMENT, inject, Injectable } from '@angular/core';

export type NgxbStorablePrimitive = boolean | string;

@Injectable({
  providedIn: 'root'
})
export class NgxbLocalStorageService {
  private readonly document = inject(DOCUMENT);

  private get storage(): Storage | null {
    return this.document.defaultView?.localStorage ?? null;
  }

  getItem(key: string): NgxbStorablePrimitive | null {
    const storage = this.storage;
    if (!storage) {
      console.error('[NgxbLocalStorageService] Local storage unavailable');
      return false;
    }

    const raw = storage.getItem(key);
    if (raw === null) {
      return null;
    }

    try {
      const parsed: unknown = JSON.parse(raw);
      return this.isStorablePrimitive(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }

  setItem(key: string, value: NgxbStorablePrimitive): boolean {
    const storage = this.storage;
    if (!storage) {
      console.error('[NgxbLocalStorageService] Local storage unavailable');
      return false;
    }

    try {
      storage.setItem(key, JSON.stringify(value));
    } catch (error) {
      const isQuotaError =
      (typeof DOMException !== 'undefined' &&
        error instanceof DOMException && (
          error.name === 'QuotaExceededError' ||
          error.name === 'NS_ERROR_DOM_QUOTA_REACHED'
        )
      ) ||
      (error instanceof Error && error.name === 'QuotaExceededError');

      if (isQuotaError) {
        // TODO - possibly add stale key removal logic to make room
        return false;
      } else {
        console.error('[NgxbLocalStorageService] Unexpected error:', String(error));
      }
    }

    return true;
  }

  getBoolean(key: string): boolean | null {
    const value = this.getItem(key);
    return typeof value === 'boolean' ? value : null;
  }

  getString(key: string): string | null {
    const value = this.getItem(key);
    return typeof value === 'string' ? value : null;
  }

  removeItem(key: string): void {
    localStorage.removeItem(key);
  }

  private isStorablePrimitive(value: unknown): value is NgxbStorablePrimitive {
    return typeof value === 'boolean' || typeof value === 'string';
  }
}
