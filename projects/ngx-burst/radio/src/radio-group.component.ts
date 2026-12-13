import { Component, forwardRef, input, model, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgxbRadioOption } from './radio-option';

type RadioOnChange<T> = (value: T | null) => void;

@Component({
  selector: 'ngxb-radio-group',
  templateUrl: './radio-group.component.html',
  host: {
    '[class.vertical]': 'vertical()',
    '[class.disabled]': 'disabled()'
  },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NgxbRadioGroupComponent),
      multi: true
    }
  ],
  imports: [
    FontAwesomeModule
  ]
})
export class NgxbRadioGroupComponent<T> implements ControlValueAccessor {
  readonly name = input.required();
  readonly options = input.required<NgxbRadioOption<T>[]>();
  readonly label = input('');
  readonly vertical = input(false);
  readonly disabled = model(false);

  protected readonly selectedValue = signal<T | null>(null);

  onChange: RadioOnChange<T> | null = null;
  onTouched: (() => void) | null = null;

  selectOption(option: NgxbRadioOption<T>): void {
    if (this.disabled()) {
      return;
    }

    this.selectedValue.set(option.value);
    this.onChange?.(option.value);
    this.onTouched?.();
  }

  writeValue(value: T | null): void {
    this.selectedValue.set(value);
  }

  registerOnChange(fn: RadioOnChange<T>): void {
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
