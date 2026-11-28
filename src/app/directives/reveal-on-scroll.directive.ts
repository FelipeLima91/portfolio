import { AfterViewInit, DestroyRef, Directive, ElementRef, OnInit, inject } from '@angular/core';

@Directive({
  selector: '[appRevealOnScroll]',
  standalone: true,
})
export class RevealOnScrollDirective implements OnInit, AfterViewInit {
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    const el = this.elementRef.nativeElement;
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      el.classList.add('is-visible');
      return;
    }

    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      el.classList.add('is-visible');
      return;
    }

    el.classList.add('reveal-ready');
  }

  ngAfterViewInit(): void {
    const el = this.elementRef.nativeElement;
    if (
      typeof window === 'undefined' ||
      typeof IntersectionObserver === 'undefined' ||
      el.classList.contains('is-visible')
    ) {
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95) {
      this.reveal();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            this.reveal();
            observer.disconnect();
            break;
          }
        }
      },
      {
        threshold: 0.02,
        rootMargin: '0px 0px -30px 0px',
      }
    );

    observer.observe(el);
    this.destroyRef.onDestroy(() => observer.disconnect());
  }

  private reveal(): void {
    const el = this.elementRef.nativeElement;
    el.classList.remove('reveal-ready');
    el.classList.add('is-visible');
  }
}
