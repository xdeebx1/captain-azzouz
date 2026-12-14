export const prefersReducedMotion = () =>
  typeof matchMedia < 'u' &&
  matchMedia('(prefers-reduced-motion: reduce)').matches;

export const isNarrowViewport = () => innerWidth < 860;

export const getLenis = () => window.__lenis;

export function scrollToTarget(target, immediate = false) {
  const lenis = getLenis();
  lenis
    ? lenis.scrollTo(target, {
        immediate: immediate,
        force: true,
        duration: 1.3,
      })
    : typeof target == 'number'
      ? scrollTo({
          top: target,
          behavior: immediate ? 'auto' : 'smooth',
        })
      : target.scrollIntoView({
          behavior: immediate ? 'auto' : 'smooth',
        });
}

export async function waitForImages(images = []) {
  (await document.fonts.ready,
    await Promise.all(
      images
        .filter(Boolean)
        .map((l) =>
          l.complete ? Promise.resolve() : l.decode().catch(() => {}),
        ),
    ));
}
