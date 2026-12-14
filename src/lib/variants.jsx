import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

const SECTION_VARIANTS = [
  {
    id: 'nav',
    label: 'النافبار',
    names: ['اللوجو في النص'],
  },
  {
    id: 'hero',
    label: 'الهيرو',
    names: ['الاسم ورا عزوز'],
  },
  {
    id: 'story',
    label: 'الحكاية',
    names: ['الكلمة بتغمق'],
  },
  {
    id: 'cast',
    label: 'الشلة',
    names: ['الشخصية بتطلع'],
  },
  {
    id: 'places',
    label: 'النجع',
    names: ['البيت والمدرسة'],
  },
  {
    id: 'game',
    label: 'اللعبة',
    names: ['النبلة والقلل'],
  },
  {
    id: 'facts',
    label: 'ورا الشاشة',
    names: ['التترات'],
  },
  {
    id: 'footer',
    label: 'الفوتر',
    names: ['بكـــار بالعرض'],
  },
];

const DEFAULT_PICKS = {
  nav: 0,
  hero: 0,
  story: 0,
  cast: 0,
  places: 0,
  game: 0,
  facts: 0,
  footer: 0,
};

const PICKS_STORAGE_KEY = 'bk-picks-3';

const PicksContext = createContext({
  picks: DEFAULT_PICKS,
  set: () => {},
});

function readInitialPicks() {
  const picks = {
    ...DEFAULT_PICKS,
  };
  try {
    const u = JSON.parse(localStorage.getItem(PICKS_STORAGE_KEY) || '{}');
    for (const a of SECTION_VARIANTS)
      u[a.id] < a.names.length && (picks[a.id] = u[a.id]);
  } catch {}
  const viewParam = new URLSearchParams(location.search).get('v');
  return (
    viewParam == null ||
      viewParam.split(',').forEach((entry) => {
        const [sectionId, variantIndex] = entry.split('.'),
          section = SECTION_VARIANTS.find((h) => h.id === sectionId);
        section &&
          +variantIndex >= 1 &&
          +variantIndex <= section.names.length &&
          (picks[sectionId] = +variantIndex - 1);
      }),
    picks
  );
}

function persistPicks(picks) {
  try {
    localStorage.setItem(PICKS_STORAGE_KEY, JSON.stringify(picks));
  } catch {}
  const encoded = Object.keys(picks)
      .filter((a) => picks[a] > 0)
      .map((a) => `${a}.${picks[a] + 1}`)
      .join(','),
    url = new URL(location.href);
  (encoded ? url.searchParams.set('v', encoded) : url.searchParams.delete('v'),
    history.replaceState(null, '', url));
}

export function PicksProvider({ children: children }) {
  const [picks, setPicks] = useState(readInitialPicks),
    setPick = useCallback(
      (c, h) =>
        setPicks((d) => ({
          ...d,
          [c]: h,
        })),
      [],
    );
  useEffect(() => {
    persistPicks(picks);
  }, [picks]);
  const contextValue = useMemo(
    () => ({
      picks: picks,
      set: setPick,
    }),
    [picks, setPick],
  );
  return (
    <PicksContext.Provider value={contextValue}>
      {children}
    </PicksContext.Provider>
  );
}

const usePick = (f) => useContext(PicksContext).picks[f];

export function Variant({ id: id, of: variants }) {
  const pick = usePick(id),
    Chosen = variants[pick] ?? variants[0];
  return <Chosen key={pick} />;
}
