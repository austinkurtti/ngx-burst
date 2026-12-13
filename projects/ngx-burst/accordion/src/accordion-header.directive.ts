import { computed, Directive, inject, input } from '@angular/core';
import { NgxbAccordionGroupDirective } from './accordion-group.directive';

@Directive({
  selector: '[ngxbAccordionHeader]',
  exportAs: 'ngxbAccordionHeader',
  host: {
    'role': 'button',
    'class': 'ngxb-accordion-header',
    'tabindex': '0',
    '[class.expanded]': 'contentExpanded()',
    '(click)': 'toggle($event)'
  }
})
export class NgxbAccordionHeaderDirective {
  private readonly group = inject(NgxbAccordionGroupDirective);

  readonly contentId = input.required<string>();
  readonly contentExpanded = computed(() => {
    const content = this.group.contents().find(c => c.contentId() === this.contentId());
    return content ? content.expanded() : false;
  });

  toggle(event: PointerEvent): void {
    this.group.toggle(this.contentId());
    event.stopPropagation();
  }
}
