import { useEffect } from 'react';
import Lenis from 'lenis';
import { ScrollTrigger, gsap } from './gsap';
import { prefersReducedMotion, scrollToTarget } from './motion';

export function useSmoothScroll() {
  (useEffect(() => {
    if (
      ((history.scrollRestoration = 'manual'),
      location.hash || scrollTo(0, 0),
      prefersReducedMotion())
    )
      return;
    const lenis = new Lenis({
      lerp: 0.11,
      wheelMultiplier: 0.9,
    });
    lenis.on('scroll', ScrollTrigger.update);
    const onTick = (u) => lenis.raf(u * 1e3);
    return (
      gsap.ticker.add(onTick),
      gsap.ticker.lagSmoothing(0),
      (window.__lenis = lenis),
      () => {
        (gsap.ticker.remove(onTick), lenis.destroy());
      }
    );
  }, []),
    useEffect(() => {
      const onDocumentClick = (event) => {
        var c, h;
        const anchor =
            (h = (c = event.target).closest) == null
              ? undefined
              : h.call(c, 'a[href^="#"]'),
          hash = anchor == null ? undefined : anchor.getAttribute('href'),
          target = hash && hash.length > 1 && document.querySelector(hash);
        target && (event.preventDefault(), scrollToTarget(target));
      };
      return (
        document.addEventListener('click', onDocumentClick),
        () => document.removeEventListener('click', onDocumentClick)
      );
    }, []),
    useEffect(() => {
      let resizeTimer = 0;
      const resizeObserver = new ResizeObserver(() => {
        (clearTimeout(resizeTimer),
          (resizeTimer = window.setTimeout(
            () => ScrollTrigger.refresh(),
            140,
          )));
      });
      resizeObserver.observe(document.body);
      const refreshTriggers = () => ScrollTrigger.refresh();
      return (
        document.fonts.ready.then(refreshTriggers),
        addEventListener('load', refreshTriggers),
        () => {
          (clearTimeout(resizeTimer),
            resizeObserver.disconnect(),
            removeEventListener('load', refreshTriggers));
        }
      );
    }, []));
}
