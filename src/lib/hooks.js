import { useEffect, useRef } from 'react';
import { ScrollTrigger, gsap } from './gsap';

export function useSectionProgress(onProgress, deps = []) {
  const ref = useRef(null),
    latestCallback = useRef(onProgress);
  return (
    (latestCallback.current = onProgress),
    useEffect(() => {
      if (!ref.current) return;
      const trigger = ScrollTrigger.create({
        trigger: ref.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (c) => latestCallback.current(c.progress),
        onRefresh: (c) => latestCallback.current(c.progress),
      });
      return (latestCallback.current(trigger.progress), () => trigger.kill());
    }, deps),
    ref
  );
}

export function useGsapScope(setup, deps = []) {
  const ref = useRef(null);
  return (
    useEffect(() => {
      const element = ref.current;
      if (!element) return;
      let cleanup,
        active = true;
      const ctx = gsap.context(() => {}, element),
        addToCtx = (_) => {
          active && ctx.add(_);
        };
      return (
        ctx.add(() => {
          cleanup = setup(element, addToCtx);
        }),
        () => {
          ((active = false), cleanup == null || cleanup(), ctx.revert());
        }
      );
    }, deps),
    ref
  );
}
