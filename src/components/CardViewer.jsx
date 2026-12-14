import { createContext, useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from '../lib/gsap';
import { CAST } from '../data/cast';
import { getLenis, prefersReducedMotion } from '../lib/motion';
import { CloseIcon, FlipHintIcon, NextIcon, PrevIcon } from './icons';
import { FigureCard } from './FigureCard';
import { padArabic2 } from '../lib/format';
import { TriangleStrip } from './decor';

const CardViewerContext = createContext(() => {});

export function CardViewerProvider({ children: children }) {
  const [startIndex, setStartIndex] = useState(null),
    open = useCallback((r) => setStartIndex(r), []);
  return (
    <CardViewerContext.Provider value={open}>
      {children}
      {startIndex !== null &&
        createPortal(
          <CardViewer start={startIndex} onClose={() => setStartIndex(null)} />,
          document.body,
        )}
    </CardViewerContext.Provider>
  );
}

function CardViewer({ start: startIndex, onClose: onClose }) {
  const [index, setIndex] = useState(startIndex),
    [flipped, setFlipped] = useState(false),
    overlayRef = useRef(null),
    cardRef = useRef(null),
    closing = useRef(false),
    count = CAST.length,
    person = CAST[index],
    close = useCallback(() => {
      if (!closing.current) {
        if (((closing.current = true), prefersReducedMotion())) {
          onClose();
          return;
        }
        gsap.to(overlayRef.current, {
          opacity: 0,
          duration: 0.25,
          ease: 'power2.out',
          onComplete: onClose,
        });
      }
    }, [onClose]),
    step = useCallback(
      (S) => {
        (setFlipped(false), setIndex((O) => (O + S + count) % count));
      },
      [count],
    );
  return (
    useEffect(() => {
      var O, T, M;
      ((O = getLenis()) == null || O.stop(),
        (document.documentElement.style.overflow = 'hidden'),
        prefersReducedMotion() ||
          (gsap.fromTo(
            overlayRef.current,
            {
              opacity: 0,
            },
            {
              opacity: 1,
              duration: 0.3,
              ease: 'power2.out',
            },
          ),
          gsap.fromTo(
            cardRef.current,
            {
              y: 40,
              scale: 0.94,
            },
            {
              y: 0,
              scale: 1,
              duration: 0.6,
              ease: 'expo.out',
              clearProps: 'transform',
            },
          )),
        (M =
          (T = overlayRef.current) == null
            ? undefined
            : T.querySelector('.vw__flip')) == null ||
          M.focus({
            preventScroll: true,
          }));
      const onKey = (j) => {
        (j.key === 'Escape' && close(),
          j.key === 'ArrowLeft' && step(1),
          j.key === 'ArrowRight' && step(-1));
      };
      return (
        addEventListener('keydown', onKey),
        () => {
          var j;
          (removeEventListener('keydown', onKey),
            (j = getLenis()) == null || j.start(),
            (document.documentElement.style.overflow = ''));
        }
      );
    }, []),
    (
      <div
        ref={overlayRef}
        className="vw"
        role="dialog"
        aria-modal="true"
        aria-label={person.name}
        onClick={(S) => S.target === S.currentTarget && close()}
      >
        <button className="vw__x round" onClick={close} aria-label="اقفل">
          <CloseIcon aria-hidden="true" />
        </button>
        <div className="vw__in">
          <button
            className="vw__nav round"
            onClick={() => step(-1)}
            aria-label="اللي قبله"
          >
            <PrevIcon aria-hidden="true" />
          </button>
          <div ref={cardRef} className="vw__card">
            <button
              className="vw__flip"
              data-back={flipped}
              onClick={() => setFlipped((S) => !S)}
              aria-pressed={flipped}
              aria-label={flipped ? 'رجّع الكارت' : 'اقلب الكارت'}
            >
              <span className="vw__face">
                <FigureCard
                  key={person.id}
                  p={person}
                  big={true}
                  tag={padArabic2(index + 1)}
                />
              </span>
              <span
                className="vw__back"
                style={{
                  '--tone': person.tone,
                }}
              >
                <span className="vw__bn serif">{person.name}</span>
                <span className="vw__br">{person.role}</span>
                <span className="vw__bl">{person.line}</span>
                <img className="vw__bi" src={person.small} alt="" />
                <TriangleStrip className="vw__tri" n={14} line="transparent" />
              </span>
            </button>
            <span className="vw__hint">
              <FlipHintIcon aria-hidden="true" />
              دوس على الكارت يتقلب
            </span>
          </div>
          <button
            className="vw__nav round"
            onClick={() => step(1)}
            aria-label="اللي بعده"
          >
            <NextIcon aria-hidden="true" />
          </button>
        </div>
      </div>
    )
  );
}
