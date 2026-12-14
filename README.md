# الكابتن عزوز (Captain Azzouz tribute site)

A one-page Arabic (RTL) scroll site for the Egyptian cartoon الكابتن عزوز, built as a tribute
(the site says so in the footer: not an official site). React 19 + Vite, animated with
[GSAP](https://gsap.com) (ScrollTrigger) and smooth scrolling from [Lenis](https://lenis.darkroom.engineering).

Same structure and design system as the بكار site (`bakkar-site`), with عزوز content.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## What's inside

- `src/sections/` — Hero (parallax sky / plane / foreground), Story (word-by-word typing),
  Cast (flip cards), Places (الشمندورة، الفوريرة), Game (النبلة والقلل minigame), Credits, Footer.
- `src/data/` — all the content: cast, places, story, credits, section labels, footer text.
  Edit these files to change text; no content is hardcoded in the components.
- `src/components/` — Navbar, character cards, card viewer, sound pill, decorations, icons.
- `src/lib/` — GSAP setup, scroll hooks, motion helpers, Lenis smooth scroll.
- `src/styles/global.css` — the whole design system; colours and spacing are CSS variables in `:root`.
- `public/img` — character, hero and place art (webp). `public/audio/theme.mp3` — the title song.

## Deploy

Vercel: framework preset **Vite**, build `npm run build`, output `dist`.
