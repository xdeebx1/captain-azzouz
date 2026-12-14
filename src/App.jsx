import { useSmoothScroll } from './lib/smoothScroll';
import { CardViewerProvider } from './components/CardViewer';
import { PicksProvider, Variant } from './lib/variants';
import { NAV_VARIANTS } from './components/Navbar';
import { HERO_VARIANTS } from './sections/Hero';
import { STORY_VARIANTS } from './sections/Story';
import { PatternDivider } from './components/decor';
import { CAST_VARIANTS } from './sections/Cast';
import { PLACES_VARIANTS } from './sections/Places';
import { GAME_VARIANTS } from './sections/Game';
import { CREDITS_VARIANTS } from './sections/Credits';
import { FOOTER_VARIANTS } from './sections/Footer';
import { SoundPill } from './components/SoundPill';

function App() {
  return (
    useSmoothScroll(),
    (
      <CardViewerProvider>
        <a className="skip" href="#story">
          تخطي للحكاية
        </a>
        <Variant id="nav" of={NAV_VARIANTS} />
        <main>
          <div id="top" data-pick="hero">
            <Variant id="hero" of={HERO_VARIANTS} />
          </div>
          <div id="story" data-pick="story">
            <Variant id="story" of={STORY_VARIANTS} />
          </div>
          <PatternDivider kind="tri" className="pd2--gap" />
          <div id="cast" data-pick="cast">
            <Variant id="cast" of={CAST_VARIANTS} />
          </div>
          <div id="places" data-pick="places">
            <Variant id="places" of={PLACES_VARIANTS} />
          </div>
          <PatternDivider kind="step" className="pd2--gap" />
          <div id="game" data-pick="game">
            <Variant id="game" of={GAME_VARIANTS} />
          </div>
          <div id="facts" data-pick="facts">
            <Variant id="facts" of={CREDITS_VARIANTS} />
          </div>
        </main>
        <div data-pick="footer">
          <Variant id="footer" of={FOOTER_VARIANTS} />
        </div>
        <SoundPill />
      </CardViewerProvider>
    )
  );
}

export function Root() {
  return (
    <PicksProvider>
      <App />
    </PicksProvider>
  );
}
