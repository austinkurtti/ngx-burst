import { Component, forwardRef, input, model, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { NgxbButtonDirective } from '@austinkurtti/ngx-burst/button';
import { NgxbMenuContentDirective, NgxbMenuDirective, NgxbMenuItemDirective, NgxbMenuWidth } from '@austinkurtti/ngx-burst/menu';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgxbSelectOption } from './select-option';

type SelectOnChange<T> = (value: T | null) => void;

@Component({
  selector: 'ngxb-select',
  templateUrl: './select.component.html',
  host: {
    '[class.disabled]': 'disabled()'
  },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NgxbSelectComponent),
      multi: true
    }
  ],
  imports: [
    FontAwesomeModule,
    NgxbButtonDirective,
    NgxbMenuContentDirective,
    NgxbMenuDirective,
    NgxbMenuItemDirective
  ]
})
export class NgxbSelectComponent<T> implements ControlValueAccessor {
  readonly inputId = input.required<string>();
  readonly label = input('');
  readonly placeholder = input('');
  readonly options = input<NgxbSelectOption<T>[]>([]);
  readonly disabled = model(false);

  protected readonly selectedOption = signal<NgxbSelectOption<T> | null>(null);

  menuWidth = NgxbMenuWidth.matchParent;

  onChange: SelectOnChange<T> | null = null;
  onTouched: (() => void) | null = null;

  optionClick(opt: NgxbSelectOption<T>) {
    if (this.selectedOption()?.value === opt.value) {
      this.selectedOption.set(null);
      this.onChange?.(null);
    } else {
      this.selectedOption.set(opt);
      this.onChange?.(opt.value);
    }

    this.onTouched?.();
  }

  writeValue(value: T): void {
    const selectedOption = this.options().find(o => o.value === value);
    if (selectedOption === undefined) {
      this.selectedOption.set(null);
    } else {
      this.selectedOption.set(selectedOption!);
    }
  }

  registerOnChange(fn: SelectOnChange<T>): void {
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
