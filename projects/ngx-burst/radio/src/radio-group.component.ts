import { Component, forwardRef, input, model, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgxbRadioOption } from './radio-option';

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
    public name = input.required();
    public options = input.required<NgxbRadioOption<T>[]>();
    public label = input('');
    public vertical = input(false);
    public disabled = model(false);

    public readonly selectedValue = signal<T | null>(null);
    public onChange = (value: T) => {};
    public onTouched = () => {};

    public selectOption(option: NgxbRadioOption<T>): void {
        if (this.disabled()) {
            return;
        }

        this.selectedValue.set(option.value);
        this.onChange(option.value);
        this.onTouched();
    }

    public writeValue(value: T | null): void {
        this.selectedValue.set(value);
    }

    public registerOnChange(fn: (value: T | null) => {}): void {
        this.onChange = fn;
    }

    public registerOnTouched(fn: () => void): void {
        this.onTouched = fn;
    }

    public setDisabledState(isDisabled: boolean): void {
        // TODO - this might need to change
        // Blend manual state with Angular Form state
        this.disabled.set(isDisabled);
    }
}
