import { afterNextRender, DestroyRef, Directive, ElementRef, inject } from '@angular/core';

@Directive({ selector: '[data-aos]', standalone: false })
export class ScrollRevealDirective {
  constructor() {
    const element = inject(ElementRef<HTMLElement>).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      element.style.transitionDelay = `${Number(element.getAttribute('data-aos-delay') || 0)}ms`;
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) element.classList.toggle('is-visible', entry.isIntersecting);
      });
      element.classList.add('scroll-reveal');
      observer.observe(element);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
