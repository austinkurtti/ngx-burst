import { Component, forwardRef, input, OnInit } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { NgxbTooltipDirective } from '@austinkurtti/ngx-burst/tooltip';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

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
    public label = input.required<string>();
    public description = input('');
    public descriptionAsTooltip = input(false);
    public disabled = input(false);

    public value = false;
    public onChange = (value: boolean) => {};
    public onTouched = () => {};

    private _id: string = '';

    public get id(): string {
        return this._id;
    }

    public ngOnInit(): void {
        this._id = crypto.randomUUID().toString();
    }

    public toggle(): void {
        if (!this.disabled()) {
            this.value = !this.value;
            this.onChange(this.value);
        }
    }

    public writeValue(val: boolean): void {
        this.value = val;
    }

    public registerOnChange(fn: (value: boolean) => {}): void {
        this.onChange = fn;
    }

    public registerOnTouched(fn: () => void): void {
        this.onTouched = fn;
    }
}
