import { useState } from 'react';
import { STORY_TEXT } from '../data/story';
import { useSectionProgress } from '../lib/hooks';
import { prefersReducedMotion } from '../lib/motion';
import { rangeProgress } from '../lib/format';

function StoryScroll() {
  const words = STORY_TEXT.split(' '),
    [progress, setProgress] = useState(0),
    ref = useSectionProgress((r) =>
      setProgress(prefersReducedMotion() ? 1 : r),
    );
  return (
    <div ref={ref} className="st2">
      <section className="stick st2__stage" aria-label="الحكاية">
        <div className="wrap st2__in">
          <p className="st2__type serif" aria-label={STORY_TEXT}>
            {words.map((word, index) => {
              const wordProgress = rangeProgress(
                progress * 1.2,
                index / words.length,
                (index + 2.5) / words.length,
              );
              return (
                <span
                  key={index}
                  aria-hidden="true"
                  className="st2__w"
                  style={{
                    '--v': wordProgress,
                  }}
                >
                  {word}{' '}
                </span>
              );
            })}
          </p>
        </div>
      </section>
    </div>
  );
}

export const STORY_VARIANTS = [StoryScroll];
