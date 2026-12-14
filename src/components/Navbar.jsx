import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from '../lib/gsap';
import { SECTIONS } from '../data/sections';
import { getLenis, prefersReducedMotion } from '../lib/motion';
import { CloseIcon, MenuIcon } from './icons';

function useActiveSection() {
  const [state, setState] = useState({
    active: '',
    past: false,
    down: false,
    progress: 0,
  });
  return (
    useEffect(() => {
      let lastScrollY = scrollY,
        frame = 0,
        scrollingDown = false;
      const update = () => {
        (cancelAnimationFrame(frame),
          (frame = requestAnimationFrame(() => {
            var g, p;
            const probeY = innerHeight * 0.45;
            let activeId = '';
            for (const { id: b } of SECTIONS) {
              const S =
                (g = document.getElementById(b)) == null
                  ? undefined
                  : g.getBoundingClientRect();
              S && S.top <= probeY && S.bottom >= probeY && (activeId = b);
            }
            const heroHeight =
              ((p = document.getElementById('top')) == null
                ? undefined
                : p.offsetHeight) ?? innerHeight;
            Math.abs(scrollY - lastScrollY) > 6 &&
              ((scrollingDown = scrollY > lastScrollY && scrollY > 200),
              (lastScrollY = scrollY));
            const maxScroll =
              document.documentElement.scrollHeight - innerHeight;
            setState({
              active: activeId,
              past: scrollY > heroHeight - innerHeight * 0.9,
              down: scrollingDown,
              progress: maxScroll > 0 ? scrollY / maxScroll : 0,
            });
          })));
      };
      return (
        update(),
        addEventListener('scroll', update, {
          passive: true,
        }),
        addEventListener('resize', update),
        () => {
          (cancelAnimationFrame(frame),
            removeEventListener('scroll', update),
            removeEventListener('resize', update));
        }
      );
    }, []),
    state
  );
}

const LogoLink = ({ className = '' }) => (
  <a className={`nl ${className}`} href="#top" aria-label="الكابتن عزوز، الرئيسية">
    <span className="nl__word serif" aria-hidden="true">
      عزوز
    </span>
  </a>
);

function MenuOverlay({ open: open, onClose: onClose, active: active }) {
  const overlayRef = useRef(null);
  return (
    useEffect(() => {
      var c;
      if (!open) return;
      ((c = getLenis()) == null || c.stop(),
        (document.documentElement.style.overflow = 'hidden'),
        !prefersReducedMotion() &&
          overlayRef.current &&
          (gsap.fromTo(
            overlayRef.current,
            {
              clipPath: 'inset(0 0 100% 0)',
            },
            {
              clipPath: 'inset(0 0 0% 0)',
              duration: 0.6,
              ease: 'expo.out',
            },
          ),
          gsap.fromTo(
            overlayRef.current.querySelectorAll('.nd__links a'),
            {
              yPercent: 60,
              opacity: 0,
            },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.8,
              stagger: 0.05,
              delay: 0.12,
              ease: 'expo.out',
            },
          )));
      const onKey = (h) => h.key === 'Escape' && onClose();
      return (
        addEventListener('keydown', onKey),
        () => {
          var h;
          (removeEventListener('keydown', onKey),
            (h = getLenis()) == null || h.start(),
            (document.documentElement.style.overflow = ''));
        }
      );
    }, [open]),
    open
      ? createPortal(
          <div
            ref={overlayRef}
            className="nd"
            role="dialog"
            aria-modal="true"
            aria-label="القايمة"
          >
            <button
              className="nd__x round"
              onClick={onClose}
              aria-label="اقفل القايمة"
            >
              <CloseIcon aria-hidden="true" />
            </button>
            <nav className="nd__links" aria-label="الأقسام">
              {SECTIONS.map(({ id: r, label: c }, h) => (
                <a
                  key={r}
                  href={`#${r}`}
                  className="serif"
                  aria-current={active === r ? 'true' : undefined}
                  onClick={onClose}
                >
                  <span className="nd__n num">
                    {String(h + 1).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d])}
                  </span>
                  {c}
                </a>
              ))}
            </nav>
          </div>,
          document.body,
        )
      : null
  );
}

const NAV_SPLIT_INDEX = Math.ceil(SECTIONS.length / 2);

const NAV_FIRST_HALF = SECTIONS.slice(0, NAV_SPLIT_INDEX);

const NAV_SECOND_HALF = SECTIONS.slice(NAV_SPLIT_INDEX);

function Navbar() {
  const { active: active, past: past } = useActiveSection(),
    [menuOpen, setMenuOpen] = useState(false),
    renderLink = ({ id: c, label: h }) => (
      <a
        key={c}
        href={`#${c}`}
        aria-current={active === c ? 'true' : undefined}
      >
        {h}
      </a>
    );
  return (
    <header className="nb nb--centre" data-past={past}>
      <div className="wrap nb__in">
        <nav className="nb__side" aria-label="الأقسام، الجزء الأول">
          {NAV_FIRST_HALF.map(renderLink)}
        </nav>
        <span />
        <nav
          className="nb__side nb__side--end"
          aria-label="الأقسام، الجزء التاني"
        >
          {NAV_SECOND_HALF.map(renderLink)}
        </nav>
        <LogoLink className="nb__logo" />
        <button
          className="nb__menu"
          onClick={() => setMenuOpen(true)}
          aria-label="افتح القايمة"
          aria-expanded={menuOpen}
        >
          <MenuIcon aria-hidden="true" />
        </button>
      </div>
      <MenuOverlay
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        active={active}
      />
    </header>
  );
}

export const NAV_VARIANTS = [Navbar];
