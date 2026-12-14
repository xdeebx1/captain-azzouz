import { useEffect, useRef, useState } from 'react';
import { VolumeOffIcon, VolumeOnIcon } from './icons';

export function SoundPill() {
  const audioRef = useRef(null),
    [visible, setVisible] = useState(false),
    [playing, setPlaying] = useState(false);
  useEffect(() => {
    const audio = new Audio();
    ((audio.preload = 'none'),
      (audio.src = '/audio/theme.mp3'),
      (audio.loop = true),
      (audio.volume = 0.42),
      (audioRef.current = audio));
    const startScrollY = scrollY;
    let armed = false;
    const unlockEvents = ['click', 'touchend', 'keydown'],
      tryPlay = () => {
        armed && audio.paused && !audio.muted && audio.play().catch(() => {});
      },
      removeUnlockListeners = () =>
        unlockEvents.forEach((O) => removeEventListener(O, tryPlay)),
      onScroll = () => {
        Math.abs(scrollY - startScrollY) < 1 ||
          ((armed = true),
          setVisible(true),
          removeEventListener('scroll', onScroll),
          tryPlay());
      },
      syncState = () => setPlaying(!audio.paused && !audio.muted);
    return (
      (audio.onplaying = () => {
        (syncState(), removeUnlockListeners());
      }),
      (audio.onpause = syncState),
      (audio.onvolumechange = syncState),
      addEventListener('scroll', onScroll, {
        passive: true,
      }),
      unlockEvents.forEach((O) =>
        addEventListener(O, tryPlay, {
          passive: true,
        }),
      ),
      () => {
        (removeEventListener('scroll', onScroll),
          removeUnlockListeners(),
          (audio.onplaying = audio.onpause = audio.onvolumechange = null),
          audio.pause(),
          audio.removeAttribute('src'),
          audio.load(),
          (audioRef.current = null));
      }
    );
  }, []);
  const toggle = () => {
    const audio = audioRef.current;
    if (audio) {
      if (audio.paused) {
        ((audio.muted = false), audio.play().catch(() => {}));
        return;
      }
      audio.muted = !audio.muted;
    }
  };
  return visible ? (
    <button
      className="theme"
      onClick={toggle}
      aria-pressed={playing}
      aria-label={playing ? 'اكتم التتر' : 'شغّل التتر'}
      data-on={playing}
    >
      {playing ? (
        <VolumeOnIcon aria-hidden="true" />
      ) : (
        <VolumeOffIcon aria-hidden="true" />
      )}
      <span className="theme__bars" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className="theme__t">التتر</span>
    </button>
  ) : null;
}
