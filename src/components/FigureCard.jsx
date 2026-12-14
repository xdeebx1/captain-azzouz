import { useRef } from 'react';
import { gsap } from '../lib/gsap';
import { prefersReducedMotion } from '../lib/motion';
import { PatternFill } from './decor';

export function FigureCard({
  p: person,
  tag: tag,
  tilt = true,
  big = false,
  className = '',
  style: style,
  children: children,
}) {
  const cardRef = useRef(null),
    settersRef = useRef(null),
    getSetters = () =>
      settersRef.current ??
      (settersRef.current = {
        x: gsap.quickTo(cardRef.current, 'rotateX', {
          duration: 0.5,
          ease: 'power3',
        }),
        y: gsap.quickTo(cardRef.current, 'rotateY', {
          duration: 0.5,
          ease: 'power3',
        }),
      }),
    onPointerMove = (event) => {
      if (
        !tilt ||
        prefersReducedMotion() ||
        event.pointerType === 'touch' ||
        !cardRef.current
      )
        return;
      const rect = cardRef.current.getBoundingClientRect(),
        setters = getSetters();
      (setters.y(((event.clientX - rect.left) / rect.width - 0.5) * 10),
        setters.x((0.5 - (event.clientY - rect.top) / rect.height) * 8));
    },
    onPointerLeave = () => {
      tilt &&
        settersRef.current &&
        (settersRef.current.x(0), settersRef.current.y(0));
    };
  return (
    <div
      className={`fig ${className}`}
      style={{
        '--tone': person.tone,
        ...style,
      }}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      <div ref={cardRef} className="fig__in">
        <PatternFill className="fig__pat" fg="rgb(0 0 0 / .11)" scale={0.9} />
        <img
          className="fig__img"
          src={big ? person.src : person.small}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
        />
        <span className="fig__fade" aria-hidden="true" />
        {tag && <span className="fig__tag">{tag}</span>}
        <span className="fig__name">
          <b className="fig__title serif">{person.name}</b>
          <span className="fig__sub">{person.role}</span>
        </span>
        {children}
      </div>
    </div>
  );
}
