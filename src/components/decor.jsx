import { useId } from 'react';
import { gsap } from '../lib/gsap';
import { useGsapScope } from '../lib/hooks';
import { prefersReducedMotion } from '../lib/motion';

export function TriangleStrip({
  n: count = 24,
  a: colorA = 'var(--nile)',
  b: colorB = 'var(--sun)',
  line: lineColor = 'var(--ink)',
  className: className,
  style: style,
  flip = false,
}) {
  return (
    <svg
      className={className}
      style={style}
      viewBox={`0 0 ${count * 20} 18`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <g transform={flip ? 'translate(0 18) scale(1 -1)' : undefined}>
        {Array.from(
          {
            length: count,
          },
          (v, g) => (
            <path
              key={g}
              className="tri"
              d={`M${g * 20 + 1} 16 L${g * 20 + 20 / 2} 2 L${(g + 1) * 20 - 1} 16Z`}
              fill={g % 2 ? colorB : colorA}
            />
          ),
        )}
        <rect x="0" y={16} width={count * 20} height="2" fill={lineColor} />
      </g>
    </svg>
  );
}

export function PatternFill({
  className: className,
  style: style,
  fg: foreground = 'var(--mud-3)',
  bg: background = 'transparent',
  scale = 1,
}) {
  const patternId = useId().replace(/:/g, ''),
    tileSize = 56 * scale;
  return (
    <svg
      className={className}
      style={style}
      aria-hidden="true"
      width="100%"
      height="100%"
    >
      <defs>
        <pattern
          id={`p${patternId}`}
          width={tileSize}
          height={tileSize}
          patternUnits="userSpaceOnUse"
        >
          <g transform={`scale(${scale})`}>
            <rect width="56" height="56" fill={background} />
            <path
              d="M0 14 7 2 14 14zM14 14 21 2 28 14zM28 14 35 2 42 14zM42 14 49 2 56 14z"
              fill={foreground}
              opacity="0.9"
            />
            <path
              d="M28 22 36 32 28 42 20 32z"
              fill="none"
              stroke={foreground}
              strokeWidth="2"
            />
            <path d="M28 28 31 32 28 36 25 32z" fill={foreground} />
            <path
              d="M0 50h56"
              stroke={foreground}
              strokeWidth="2"
              strokeDasharray="4 4"
            />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#p${patternId})`} />
    </svg>
  );
}

export function PatternDivider({
  kind = 'tri',
  n: count = 16,
  className = '',
}) {
  const ref = useGsapScope((root) => {
      const lines = root.querySelectorAll('.ln');
      if (
        (lines.forEach((_) => {
          const v = _.getTotalLength();
          ((_.style.strokeDasharray = `${v}`),
            (_.style.strokeDashoffset = prefersReducedMotion() ? '0' : `${v}`));
        }),
        prefersReducedMotion())
      ) {
        root.querySelectorAll('.fl').forEach((_) => (_.style.opacity = '1'));
        return;
      }
      gsap
        .timeline({
          scrollTrigger: {
            trigger: root,
            start: 'top 92%',
            end: 'top 45%',
            scrub: 0.6,
          },
        })
        .to(
          lines,
          {
            strokeDashoffset: 0,
            stagger: {
              each: 0.015,
              from: 'end',
            },
            ease: 'none',
          },
          0,
        )
        .to(
          root.querySelectorAll('.fl'),
          {
            opacity: 1,
            stagger: {
              each: 0.015,
              from: 'end',
            },
            ease: 'none',
          },
          0.35,
        );
    }),
    tileWidth = 100,
    tiles = Array.from(
      {
        length: count,
      },
      (h, d) => d,
    );
  return (
    <div
      ref={ref}
      className={`pd2 pd2--${kind} ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox={`0 0 ${count * tileWidth} ${kind === 'tri' ? 170 : 70}`}
        preserveAspectRatio="xMidYMid meet"
      >
        {kind === 'tri' &&
          tiles.map((h) => (
            <g key={h} transform={`translate(${h * tileWidth} 0)`}>
              <path
                className="fl"
                d="M0 70 L50 10 L100 70Z"
                fill={h % 2 ? 'var(--sun)' : 'var(--nile)'}
              />
              <path className="ln" d="M0 70 L50 10 L100 70" />
              <path
                className="fl"
                d="M50 84 L76 112 L50 140 L24 112Z"
                fill={h % 3 ? 'var(--vest)' : 'var(--leaf)'}
              />
              <path className="ln" d="M50 84 L76 112 L50 140 L24 112Z" />
              <path
                className="ln"
                d="M0 160 L25 146 L50 160 L75 146 L100 160"
              />
            </g>
          ))}
        {kind === 'zig' &&
          tiles.map((h) => (
            <g key={h} transform={`translate(${h * tileWidth} 0)`}>
              <path className="fl" d="M0 60 L25 15 L50 60Z" fill="var(--sun)" />
              <path
                className="fl"
                d="M50 60 L75 15 L100 60Z"
                fill="var(--nile)"
              />
              <path className="ln" d="M0 60 L25 15 L50 60 L75 15 L100 60" />
              <path className="ln" d="M0 66 H100" />
            </g>
          ))}
        {kind === 'step' &&
          tiles.map((h) => (
            <g key={h} transform={`translate(${h * tileWidth} 0)`}>
              <path
                className="fl"
                d="M0 66 V46 H20 V28 H40 V10 H60 V28 H80 V46 H100 V66Z"
                fill={h % 2 ? 'var(--nile)' : 'var(--sun)'}
              />
              <path
                className="ln"
                d="M0 66 V46 H20 V28 H40 V10 H60 V28 H80 V46 H100 V66"
              />
            </g>
          ))}
      </svg>
    </div>
  );
}
