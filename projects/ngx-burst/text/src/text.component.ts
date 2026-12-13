import { Component, forwardRef, input, model, output } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { NgxbButtonDirective, NgxbButtonType } from '@austinkurtti/ngx-burst/button';
import { NgxbTooltipDirective } from '@austinkurtti/ngx-burst/tooltip';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { IconProp } from '@fortawesome/fontawesome-svg-core';

type TextOnChange = (value: string) => void;

// TODO - don't hide the button when focusing on the input
@Component({
  selector: 'ngxb-text',
  templateUrl: './text.component.html',
  host: {
    '[class.disabled]': 'disabled()',
    '[class.with-button]': '!!buttonIcon()'
  },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NgxbTextComponent),
      multi: true
    }
  ],
  imports: [
    FontAwesomeModule,
    NgxbButtonDirective,
    NgxbTooltipDirective
  ]
})
export class NgxbTextComponent implements ControlValueAccessor {
  readonly buttonIcon = input<IconProp | undefined>();
  readonly buttonTooltip = input('');
  readonly inputId = input.required<string>();
  readonly label = input('');
  readonly placeholder = input('');
  readonly minLength = input(0);
  readonly maxLength = input(100);
  readonly disabled = model(false);

  readonly buttonClick = output();

  protected buttonType = NgxbButtonType.subtle;
  protected value = '';

  onChange: TextOnChange | null = null;
  onTouched: (() => void) | null = null;

  onInput(event: Event) {
    const inputEl = event.target as HTMLInputElement;
    this.value = inputEl.value;
    this.onChange?.(this.value);
    this.onTouched?.();
  }

  writeValue(value: string): void {
    this.value = value;
  }

  registerOnChange(fn: TextOnChange): void {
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
