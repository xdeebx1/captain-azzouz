import { useState } from 'react';
import { useSectionProgress } from '../lib/hooks';
import { prefersReducedMotion } from '../lib/motion';
import { CREDITS } from '../data/credits';
import { rangeProgress } from '../lib/format';

const easeOutCubic = (f) => 1 - Math.pow(1 - Math.min(1, Math.max(0, f)), 3);

const MASKED_MODES = ['rise', 'drop', 'slide', 'swing'];

function creditWordStyle(mode, inProgress, outProgress, wordIndex) {
  const inverse = 1 - inProgress;
  switch (mode) {
    case 'rise':
      return {
        transform: `translateY(${inverse * 105 - outProgress * 105}%)`,
      };
    case 'drop':
      return {
        transform: `translateY(${-inverse * 105 + outProgress * 105}%)`,
      };
    case 'zoom':
      return {
        opacity: inProgress - outProgress,
        transform: `scale(${0.55 + inProgress * 0.45 + outProgress * 0.5})`,
      };
    case 'slide':
      return {
        transform: `translateX(${inverse * -110 + outProgress * 110}%)`,
      };
    case 'flip':
      return {
        opacity: Math.min(1, inProgress * 2) - outProgress,
        transform: `perspective(600px) rotateX(${inverse * 95 - outProgress * 95}deg)`,
      };
    case 'stamp':
      return {
        opacity: inProgress - outProgress,
        transform: `scale(${1 + inverse * 1.4}) translateY(${outProgress * 30}%)`,
      };
    case 'split': {
      const c = wordIndex % 2 ? 1 : -1;
      return {
        opacity: inProgress - outProgress,
        transform: `translateX(${c * (inverse * 60 + outProgress * 60)}vw)`,
      };
    }
    case 'wipe':
      return {
        clipPath: `inset(-20% ${inverse * 100}% -20% ${outProgress * 100}%)`,
      };
    case 'swing':
      return {
        transform: `translateY(${inverse * 100 - outProgress * 100}%) rotate(${inverse * 14 - outProgress * 14}deg)`,
      };
    case 'curtain':
      return {
        clipPath: `inset(${(inverse + outProgress) * 50}% 0 ${(inverse + outProgress) * 50}% 0)`,
        transform: `scaleY(${0.8 + inProgress * 0.2})`,
      };
  }
}

function CreditsSection({ mode: mode }) {
  const [progress, setProgress] = useState(0),
    ref = useSectionProgress((_) =>
      setProgress(prefersReducedMotion() ? 0.1 : _),
    ),
    count = CREDITS.length,
    position = rangeProgress(progress, 0, 0.97) * count,
    activeIndex = Math.min(count - 1, Math.floor(position)),
    masked = MASKED_MODES.includes(mode);
  return (
    <div ref={ref} className="ft1">
      <section className="stick ft1__stage" aria-label="ورا الشاشة">
        {CREDITS.map((credit, index) => {
          const local = position - index;
          if (local < -0.05 || local > 1.05) return null;
          const isLast = index === count - 1,
            fadeIn = (O) => easeOutCubic((local - O) / 0.3),
            fadeOut = (O) =>
              isLast ? 0 : easeOutCubic((local - 0.78 - O) / 0.22);
          return (
            <div
              key={credit.n}
              className="ft1__slot"
              aria-hidden={index !== activeIndex}
            >
              <span
                className="ft1__k"
                style={{
                  opacity: fadeIn(0) - fadeOut(0),
                  transform: `translateY(${(1 - fadeIn(0)) * 12 - fadeOut(0) * 12}px)`,
                }}
              >
                {credit.k}
              </span>
              <span className="ft1__n serif">
                {credit.n.split(' ').map((word, wordIndex) => {
                  const delay = wordIndex * 0.07;
                  return (
                    <span key={wordIndex} className="ft1__m" data-mask={masked}>
                      <span
                        className="ft1__w"
                        style={creditWordStyle(
                          mode,
                          fadeIn(0.05 + delay),
                          fadeOut(delay),
                          wordIndex,
                        )}
                      >
                        {word}
                      </span>
                    </span>
                  );
                })}
              </span>
            </div>
          );
        })}
        <ol className="ft1__ticks" aria-hidden="true">
          {CREDITS.map((_, v) => (
            <li key={_.n} data-on={v <= activeIndex} />
          ))}
        </ol>
      </section>
    </div>
  );
}

export const CREDITS_VARIANTS = [() => <CreditsSection mode="rise" />];
