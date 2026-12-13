import { Component, forwardRef, model } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

type CheckboxOnChange = (value: boolean) => void;

@Component({
  selector: 'ngxb-checkbox',
  templateUrl: './checkbox.component.html',
  host: {
    '[style.display]': '"inline-block"'
  },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NgxbCheckboxComponent),
      multi: true
    }
  ],
  imports: [
    FontAwesomeModule
  ]
})
export class NgxbCheckboxComponent implements ControlValueAccessor {
  readonly disabled = model(false);

  protected checked = false;

  onChange: CheckboxOnChange | null = null;
  onTouched: (() => void) | null = null;

  toggleCheck(): void {
    if (this.disabled()) {
      return;
    }

    this.checked = !this.checked;
    this.onChange?.(this.checked);
    this.onTouched?.();
  }

  writeValue(value: boolean): void {
    this.checked = value;
  }

  registerOnChange(fn: CheckboxOnChange): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    // TODO - this might need to change
    // Blend manual state with Angular Form state
    this.disabled.set(isDisabled);
  }
}
