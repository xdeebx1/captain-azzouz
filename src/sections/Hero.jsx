import { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsap';
import { useGsapScope } from '../lib/hooks';
import {
  isNarrowViewport,
  prefersReducedMotion,
  waitForImages,
} from '../lib/motion';

function HeroScene({
  cls: extraClass = '',
  back: back,
  front: front,
  intro: intro,
  scroll: onScroll,
  label = 'الكابتن عزوز في السما',
  still = false,
}) {
  const rootRef = useGsapScope((root, register) => {
    const select = gsap.utils.selector(root);
    if (
      (waitForImages([...root.querySelectorAll('img')]).then(() =>
        register(() => {
          if (((root.dataset.ready = 'true'), prefersReducedMotion())) return;
          const introTimeline = gsap
            .timeline({
              defaults: {
                ease: 'expo.out',
              },
            })
            .from(
              select('.scene__sky'),
              {
                scale: 1.12,
                duration: 2.4,
                ease: 'power3.out',
              },
              0,
            )
            .from(
              select('.scene__fgbox'),
              {
                yPercent: 22,
                duration: 1.6,
              },
              0.05,
            )
            .from(
              select('.scene__frame'),
              {
                yPercent: 34,
                duration: 1.8,
              },
              0.32,
            );
          intro == null || intro(introTimeline, select, root);
        }),
      ),
      prefersReducedMotion())
    )
      return;
    const scrollTimeline = gsap.timeline({
      scrollTrigger: {
        trigger: root,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.6,
        invalidateOnRefresh: true,
      },
    });
    scrollTimeline
      .to(
        select('.scene__sky'),
        {
          scale: 1.1,
          yPercent: -3,
          ease: 'none',
          duration: 1,
        },
        0,
      )
      .to(
        select('.scene__boy'),
        {
          yPercent: 9,
          scale: 1.04,
          ease: 'power1.in',
          duration: 1,
        },
        0,
      );
    const stageClip = isNarrowViewport()
      ? 'inset(12px 12px 12px 12px round 24px)'
      : 'inset(20px 20px 20px 20px round 40px)';
    (scrollTimeline.fromTo(
      select('.hr__stage'),
      {
        clipPath: 'inset(0px 0px 0px 0px round 0px)',
      },
      {
        clipPath: stageClip,
        ease: 'power2.inOut',
        duration: 0.5,
      },
      0.5,
    ),
      onScroll == null || onScroll(scrollTimeline, select, root));
    const parallaxLayers = [
        ['.scene__sky', 6],
        ['.scene__back', 10],
        ['.scene__boy', 18],
        ['.scene__fg', 4],
      ]
        .filter(([T]) => select(T).length && !(still && T === '.scene__back'))
        .map(([T, M]) => ({
          x: gsap.quickTo(select(T), 'x', {
            duration: 1.4,
            ease: 'power3',
          }),
          d: M,
        })),
      onPointerMove = (T) => {
        if (T.pointerType === 'touch') return;
        const M = T.clientX / innerWidth - 0.5;
        parallaxLayers.forEach((j) => j.x(-M * j.d));
      };
    return (
      addEventListener('pointermove', onPointerMove),
      () => removeEventListener('pointermove', onPointerMove)
    );
  });
  return (
    <div ref={rootRef} className={`hr ${extraClass}`} data-ready="false">
      <section className="stick hr__stage" aria-label={label}>
        <h1 className="sr">الكابتن عزوز، مسلسل كرتون مصري</h1>
        <div className="scene" aria-hidden="true">
          <img
            className="scene__sky"
            src="/img/hero/sky.webp"
            srcSet="/img/hero/sky-s.webp 1200w, /img/hero/sky.webp 2400w"
            sizes="100vw"
            alt=""
            fetchPriority="high"
          />
          {back && <div className="scene__back">{back}</div>}
          <div className="scene__frame">
            <img
              className="scene__boy"
              src="/img/hero/azzouz.webp"
              srcSet="/img/hero/azzouz-s.webp 1200w, /img/hero/azzouz-m.webp 1800w, /img/hero/azzouz.webp 2400w"
              sizes="(max-aspect-ratio: 11/10) 230vw, 100vw"
              alt=""
              fetchPriority="high"
            />
          </div>
          <div className="scene__fgbox">
            <img
              className="scene__fg"
              src="/img/hero/fg.webp"
              srcSet="/img/hero/fg-s.webp 1200w, /img/hero/fg-m.webp 1800w, /img/hero/fg.webp 2400w"
              sizes="(max-aspect-ratio: 11/10) 205vw, 100vw"
              alt=""
              fetchPriority="high"
            />
          </div>
          <div className="scene__ground" />
          {front}
        </div>
      </section>
    </div>
  );
}

function HeroName() {
  const ref = useRef(null);
  return (
    useEffect(() => {
      const container = ref.current;
      if (!container) return;
      const scene = container.closest('.scene'),
        frame = scene.querySelector('.scene__frame'),
        word = container.querySelector('.hn__w'),
        text = container.querySelector('.hn__t'),
        base = container.querySelector('.hn__base'),
        probe = container.querySelector('.hn__probe'),
        measure = (b) => (
          (probe.textContent = b),
          probe.getBoundingClientRect().width
        ),
        layout = () => {
          const frameLeft = frame.offsetLeft,
            frameTop = frame.offsetTop,
            frameWidth = frame.offsetWidth,
            frameHeight = frame.offsetHeight,
            sceneWidth = scene.clientWidth,
            xAt = (tt) => frameLeft + (tt / 100) * frameWidth,
            yAt = (tt) => frameTop + (tt / 100) * frameHeight,
            kashidaWidth = measure('ـ'.repeat(10)) / 10,
            startWidth = measure('بكـ') - kashidaWidth,
            endWidth = measure('ـار') - kashidaWidth,
            portrait = innerWidth / innerHeight <= 1.1;
          let leftX, rightX, fontPercent, kashidaCount, baseY;
          if (portrait)
            ((leftX = sceneWidth * 0.06),
              (rightX = sceneWidth * 0.94),
              (kashidaCount = 2),
              (fontPercent =
                ((rightX - leftX) /
                  (startWidth + endWidth + kashidaCount * kashidaWidth)) *
                100),
              (baseY = yAt(11)));
          else {
            const tt = xAt(88) - xAt(50);
            ((rightX = xAt(50) + tt),
              (leftX = xAt(50) - tt),
              (fontPercent = Math.min(
                frameHeight * 0.34,
                ((tt * 2) / (startWidth + endWidth + 4 * kashidaWidth)) * 100,
              )),
              (kashidaCount = Math.max(
                2,
                Math.round(
                  (rightX -
                    leftX -
                    ((startWidth + endWidth) * fontPercent) / 100) /
                    ((kashidaWidth * fontPercent) / 100),
                ),
              )),
              (baseY = yAt(90 - 47 * 0.94)));
          }
          ((text.textContent = 'بك' + 'ـ'.repeat(kashidaCount) + 'ار'),
            (word.style.fontSize = `${fontPercent}px`),
            (text.style.transform = 'none'));
          const textWidth = text.getBoundingClientRect().width;
          if (
            ((text.style.transform = `scaleX(${(rightX - leftX) / textWidth})`),
            (word.style.right = `${sceneWidth - rightX}px`),
            (word.style.top = '0px'),
            (word.style.top = `${baseY - (base.getBoundingClientRect().top - word.getBoundingClientRect().top)}px`),
            portrait)
          ) {
            const tt = text.getBoundingClientRect(),
              et = scene.getBoundingClientRect();
            word.style.top = `${parseFloat(word.style.top) + (et.top + yAt(17) * 0.5) - (tt.top + tt.height / 2)}px`;
          }
          if (!portrait) {
            const tt = text.getBoundingClientRect(),
              et = scene.getBoundingClientRect();
            word.style.top = `${parseFloat(word.style.top) + (et.top + scene.clientHeight * 0.37) - (tt.top + tt.height / 2)}px`;
          }
        };
      let cancelled = false;
      document.fonts.ready.then(() => !cancelled && layout());
      const resizeObserver = new ResizeObserver(() => layout());
      return (
        resizeObserver.observe(scene),
        () => {
          ((cancelled = true), resizeObserver.disconnect());
        }
      );
    }, []),
    (
      <HeroScene
        cls="hr--name"
        still={true}
        back={
          <div ref={ref} className="hn">
            <span className="hn__w serif">
              <i className="hn__base" />
              <span className="hn__t">بكـــار</span>
            </span>
            <span className="hn__probe serif" aria-hidden="true" />
          </div>
        }
        intro={(timeline, select) =>
          timeline.from(
            select('.hn__w'),
            {
              yPercent: 40,
              opacity: 0,
              duration: 1.6,
            },
            0.1,
          )
        }
      />
    )
  );
}

export const HERO_VARIANTS = [HeroName];
