import { Directive, ElementRef, OnInit } from '@angular/core';

/** Adds the `in-view` class once the element enters the viewport. */
@Directive({ selector: '[inView]', standalone: false })
export class InViewDirective implements OnInit {
  constructor(private el: ElementRef) {}

  ngOnInit(): void {
    const target = this.el.nativeElement as HTMLElement;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          target.classList.add('in-view');
          observer.unobserve(target);
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(target);
  }
}
