import { Component, forwardRef, input, OnInit } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { NgxbTooltipDirective } from '@austinkurtti/ngx-burst/tooltip';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

type ToggleOnChange = (value: boolean) => void;

@Component({
  selector: 'ngxb-toggle',
  templateUrl: './toggle.component.html',
  host: {
    '[class.disabled]': 'disabled()',
    '[style.display]': '"block"'
  },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NgxbToggleComponent),
      multi: true
    }
  ],
  imports: [
    FontAwesomeModule,
    NgxbTooltipDirective
  ]
})
export class NgxbToggleComponent implements ControlValueAccessor, OnInit {
  readonly label = input.required<string>();
  readonly description = input('');
  readonly descriptionAsTooltip = input(false);
  readonly disabled = input(false);

  protected  value = false;

  onChange: ToggleOnChange | null = null;
  onTouched: (() => void) | null = null;

  private _id = '';

  get id(): string {
    return this._id;
  }

  ngOnInit(): void {
    this._id = crypto.randomUUID().toString();
  }

  toggle(): void {
    if (!this.disabled()) {
      this.value = !this.value;
      this.onChange?.(this.value);
      this.onTouched?.();
    }
  }

  writeValue(val: boolean): void {
    this.value = val;
  }

  registerOnChange(fn: ToggleOnChange): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
}
