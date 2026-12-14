import { useEffect, useRef } from 'react';
import { SECTIONS } from '../data/sections';
import { CURRENT_YEAR_AR, FOOTER_TEXT } from '../data/site';
import { ArrowUpIcon } from '../components/icons';
import { PatternDivider } from '../components/decor';

function FooterLinks({ className = '' }) {
  return (
    <nav className={`ft-links ${className}`} aria-label="روابط الفوتر">
      {SECTIONS.map(({ id: l, label: u }) => (
        <a key={l} href={`#${l}`}>
          <span>{u}</span>
        </a>
      ))}
    </nav>
  );
}

function FooterLegal({ className = '' }) {
  return (
    <div className={`ft-legal ${className}`}>
      <span>
        {'موقع تحية لمسلسل الكابتن عزوز، مش موقع رسمي. © '}
        {CURRENT_YEAR_AR}
      </span>
      <a href="#top" className="ft-up">
        لفوق
        <ArrowUpIcon aria-hidden="true" />
      </a>
    </div>
  );
}

function useStretchWord(ref) {
  useEffect(() => {
    const word = ref.current,
      parent = word?.parentElement;
    if (!word || !parent) return;
    const fit = () => {
      word.style.fontSize = '';
      const style = getComputedStyle(parent),
        available =
          parent.clientWidth -
          parseFloat(style.paddingLeft) -
          parseFloat(style.paddingRight),
        measure = (count) => (
          (word.textContent = 'بكـ' + 'ـ'.repeat(count) + 'ار'),
          word.getBoundingClientRect().width
        ),
        baseWidth = measure(0),
        kashidaWidth = measure(1) - baseWidth,
        count = Math.max(
          1,
          Math.floor((available - baseWidth) / Math.max(kashidaWidth, 1)),
        ),
        fullWidth = measure(count);
      word.style.fontSize = `${parseFloat(getComputedStyle(word).fontSize) * (available / fullWidth)}px`;
    };
    document.fonts.ready.then(fit);
    const r = new ResizeObserver(fit);
    return (r.observe(parent), () => r.disconnect());
  }, []);
}

function Footer() {
  const wordRef = useRef(null);
  return (
    useStretchWord(wordRef),
    (
      <footer className="fs">
        <PatternDivider kind="tri" n={18} />
        <div className="wrap fs__in">
          <div className="fs__row">
            <p className="fs__about">{FOOTER_TEXT}</p>
            <FooterLinks />
          </div>
          <div className="fs__word">
            <span ref={wordRef} className="serif" aria-label="عزوز">
              عـزوز
            </span>
          </div>
          <FooterLegal />
        </div>
      </footer>
    )
  );
}

export const FOOTER_VARIANTS = [Footer];
