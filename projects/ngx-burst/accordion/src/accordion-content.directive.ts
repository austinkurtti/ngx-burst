import { Directive, input, model } from '@angular/core';

@Directive({
  selector: '[ngxbAccordionContent]',
  exportAs: 'ngxbAccordionContent',
  host: {
    'class': 'ngxb-accordion-content',
    '[style.display]': 'expanded() ? "block" : "none"'
  }
})
export class NgxbAccordionContentDirective {
  readonly contentId = input.required<string>();
  readonly expanded = model(false);
}
