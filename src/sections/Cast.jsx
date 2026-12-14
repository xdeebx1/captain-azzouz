import { useState } from 'react';
import { gsap } from '../lib/gsap';
import { useGsapScope } from '../lib/hooks';
import { prefersReducedMotion } from '../lib/motion';
import { CAST } from '../data/cast';
import { FigureCard } from '../components/FigureCard';

const CONFETTI_BITS = Array.from(
  {
    length: 14,
  },
  (f, l) => ({
    a: (l / 14) * 360 + (l % 3) * 9,
    d: 90 + (l % 4) * 26,
    c: ['var(--sun)', 'var(--nile)', 'var(--vest)', 'var(--leaf)'][l % 4],
  }),
);

function CastCarousel({ anim = 'jelly' }) {
  const [middleIndex, setMiddleIndex] = useState(0),
    [hop, setHop] = useState(null),
    rootRef = useGsapScope((root) => {
      const select = gsap.utils.selector(root),
        track = select('.cs__track')[0],
        cards = select('.cs__card'),
        updateMiddle = (self) =>
          setMiddleIndex(
            Math.min(
              cards.length - 1,
              Math.round((self?.progress ?? 0) * (cards.length - 1)),
            ),
          );
      if ((updateMiddle(), prefersReducedMotion())) return;
      const maxShift = () => Math.max(0, track.scrollWidth - innerWidth);
      gsap.to(track, {
        x: () => maxShift(),
        ease: 'none',
        scrollTrigger: {
          trigger: select('.cs__stage')[0],
          start: 'top top',
          end: () => `+=${maxShift() + innerHeight * 0.4}`,
          pin: true,
          scrub: 0.5,
          invalidateOnRefresh: true,
          onUpdate: updateMiddle,
          onRefresh: updateMiddle,
        },
      });
    }),
    current = CAST[middleIndex];
  return (
    <section ref={rootRef} className={`cs cs--${anim}`} aria-label="الشلة">
      <div className="cs__stage">
        <div className="wrap">
          <h2 className="h2 cs__title">الشلة</h2>
        </div>
        <div className="cs__view">
          <div className="cs__track">
            {CAST.map((d, _) => (
              <button
                key={d.id}
                className="cs__card"
                data-mid={middleIndex === _}
                data-hop={hop?.i === _}
                onClick={() =>
                  setHop({
                    i: _,
                    k: Date.now(),
                  })
                }
                aria-label={`${d.name}، ${d.role}`}
              >
                <span key={hop?.i === _ ? hop.k : 0} className="cs__hop">
                  <FigureCard p={d} tilt={false} />
                </span>
                {anim === 'confetti' && hop?.i === _ && (
                  <span key={hop.k} className="cs__bits" aria-hidden="true">
                    {CONFETTI_BITS.map((v, g) => (
                      <i
                        key={g}
                        style={{
                          '--a': `${v.a}deg`,
                          '--d': `${v.d}px`,
                          '--c': v.c,
                        }}
                      />
                    ))}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
        <div className="wrap">
          <p key={current.id} className="cs__line" aria-live="polite">
            <b>{current.name}</b>
            <span>{current.line}</span>
          </p>
        </div>
      </div>
    </section>
  );
}

export const CAST_VARIANTS = [() => <CastCarousel anim="pop" />];
