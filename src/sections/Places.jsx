import { Fragment } from 'react';
import { gsap } from '../lib/gsap';
import { useGsapScope } from '../lib/hooks';
import { prefersReducedMotion } from '../lib/motion';
import { PLACES } from '../data/places';

function PlacesSection({ mode: mode }) {
  const rootRef = useGsapScope(
    (root) => {
      if (
        !prefersReducedMotion() &&
        (root.querySelectorAll('.pz__row').forEach((row, index) => {
          const image = row.querySelector('.pz__img'),
            copy = row.querySelectorAll('.pz__copy > *'),
            ghost = row.querySelector('.pz__ghost'),
            triggerConfig = {
              trigger: row,
              start: 'top 85%',
              end: 'center 50%',
              scrub: 0.7,
            },
            timeline = gsap.timeline({
              scrollTrigger: triggerConfig,
            });
          (mode === 'rise' &&
            timeline.fromTo(
              image,
              {
                yPercent: 30,
                scale: 0.86,
                opacity: 0,
              },
              {
                yPercent: 0,
                scale: 1,
                opacity: 1,
                ease: 'power3.out',
              },
              0,
            ),
            mode === 'turn' &&
              timeline.fromTo(
                image,
                {
                  rotateY: index % 2 ? -32 : 32,
                  rotateX: 8,
                  scale: 0.9,
                  opacity: 0.2,
                },
                {
                  rotateY: 0,
                  rotateX: 0,
                  scale: 1,
                  opacity: 1,
                  ease: 'power2.out',
                },
                0,
              ),
            mode === 'ghost' &&
              (timeline.fromTo(
                image,
                {
                  y: 80,
                },
                {
                  y: 0,
                  ease: 'none',
                },
                0,
              ),
              ghost &&
                gsap.fromTo(
                  ghost,
                  {
                    xPercent: index % 2 ? -12 : 12,
                  },
                  {
                    xPercent: index % 2 ? 12 : -12,
                    ease: 'none',
                    scrollTrigger: {
                      trigger: row,
                      start: 'top bottom',
                      end: 'bottom top',
                      scrub: true,
                    },
                  },
                )),
            mode === 'path' &&
              timeline.fromTo(
                image,
                {
                  opacity: 0,
                  y: 40,
                },
                {
                  opacity: 1,
                  y: 0,
                  ease: 'power2.out',
                },
                0,
              ),
            mode === 'wipe' &&
              timeline
                .fromTo(
                  row.querySelector('.pz__frame'),
                  {
                    clipPath:
                      index % 2
                        ? 'inset(0 0 0 100% round 28px)'
                        : 'inset(0 100% 0 0 round 28px)',
                  },
                  {
                    clipPath: 'inset(0 0% 0 0% round 28px)',
                    ease: 'power2.inOut',
                  },
                  0,
                )
                .fromTo(
                  image,
                  {
                    scale: 1.25,
                  },
                  {
                    scale: 1,
                    ease: 'none',
                  },
                  0,
                ),
            timeline.fromTo(
              copy,
              {
                y: 36,
                opacity: 0,
              },
              {
                y: 0,
                opacity: 1,
                stagger: 0.08,
                ease: 'power2.out',
              },
              0.15,
            ));
        }),
        mode === 'path')
      ) {
        const a = root.querySelector('.pz__route path');
        a &&
          gsap.fromTo(
            a,
            {
              strokeDashoffset: 1,
            },
            {
              strokeDashoffset: 0,
              ease: 'none',
              scrollTrigger: {
                trigger: root,
                start: 'top 60%',
                end: 'bottom 70%',
                scrub: 0.6,
              },
            },
          );
      }
    },
    [mode],
  );
  return (
    <section ref={rootRef} className={`pz pz--${mode}`} aria-label="النجع">
      <div className="wrap">
        <div className="pz__list">
          {mode === 'path' && (
            <svg
              className="pz__route"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d="M70 18 C 95 40, 10 50, 30 82" pathLength={1} />
            </svg>
          )}
          {PLACES.map((place, index) => (
            <article
              key={place.id}
              className="pz__row"
              data-flip={index % 2 === 1}
            >
              {mode === 'ghost' && (
                <p className="pz__ghost serif" aria-hidden="true">
                  {place.tag}
                </p>
              )}
              <div className="pz__copy">
                <h3 className="pz__name serif">
                  {place.name.split(' ').length > 2 ? (
                    <Fragment>
                      {place.name.split(' ').slice(0, 2).join(' ')}
                      <br />
                      {place.name.split(' ').slice(2).join(' ')}
                    </Fragment>
                  ) : (
                    place.name
                  )}
                </h3>
                <p className="pz__line">{place.line}</p>
              </div>
              <div className="pz__frame">
                <img
                  className="pz__img"
                  src={place.src}
                  srcSet={`${place.small} 1000w, ${place.src} 2200w`}
                  sizes="(max-width: 860px) 100vw, 55vw"
                  alt={place.name}
                  loading="lazy"
                />
                <span className="pz__shadow" aria-hidden="true" />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const PlacesRise = () => <PlacesSection mode="rise" />;

export const PLACES_VARIANTS = [PlacesRise];
