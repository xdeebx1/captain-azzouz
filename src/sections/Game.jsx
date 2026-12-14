import { useEffect, useRef, useState } from 'react';
import { toArabicDigits } from '../lib/format';
import {
  CAP_RADIUS,
  GRAVITY,
  MAX_PULL,
  MOBILE_QUERY,
  PHYSICS_STEP,
  REFERENCE_WIDTH,
  RESPONSIVE_QUERY,
  bounceOffBox,
  buildLevel,
  drawCap,
  drawPot,
  drawTrajectory,
  stepCapPhysics,
} from '../game/physics';

const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

function RollingNumber({ n: n }) {
  const digits = toArabicDigits(n);
  return (
    <span className="kt__roll" aria-hidden="true">
      {[...digits].map((digit, position) => {
        const digitIndex = ARABIC_DIGITS.indexOf(digit);
        return (
          <span key={digits.length - position} className="kt__cell">
            <span
              className="kt__col"
              style={{
                transform: `translateY(${-digitIndex * 10}%)`,
              }}
            >
              {[...ARABIC_DIGITS].map((c) => (
                <span key={c}>{c}</span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}

const CapIcon = ({ on: on }) => (
  <svg className="kt__cap" data-on={on} viewBox="0 0 40 26" aria-hidden="true">
    <path d="M2 22 C 4 6, 36 6, 38 22 Z" className="kt__cap-d" />
    <path d="M8 17 L14 10 L20 17 L26 10 L32 17" className="kt__cap-z" />
    <rect x="1" y="21" width="38" height="4" rx="2" className="kt__cap-r" />
  </svg>
);

function ScoreTally({
  n: count,
  unit: unit,
  best: best,
  fill: filled,
  say: say,
  round: round,
}) {
  return (
    <div className="kt__tally">
      <p className="kt__say serif" aria-live="polite">
        {say}
      </p>
      <div className="kt__score">
        <div className="kt__count" data-on={count > 0}>
          <span
            className="kt__n serif"
            aria-label={`${toArabicDigits(count)} ${unit}`}
          >
            <RollingNumber n={count} />
          </span>
          <span className="kt__unit">{unit}</span>
        </div>
        <div className="kt__tray">
          <div className="kt__caps">
            {[0, 1, 2, 3, 4].map((h) => (
              <CapIcon key={h} on={h < filled} />
            ))}
          </div>
          <span className="kt__best">
            {round ? `${round} · ` : ''}
            {'أحسن رقم '}
            {toArabicDigits(best)}
          </span>
        </div>
      </div>
    </div>
  );
}

function useBestScore(storageKey) {
  const [best, setBest] = useState(() => {
    try {
      return Number(localStorage.getItem(storageKey) || 0);
    } catch {
      return 0;
    }
  });
  return [
    best,
    (value) => {
      if (value > best) {
        setBest(value);
        try {
          localStorage.setItem(storageKey, String(value));
        } catch {}
      }
    },
  ];
}

const pickRandom = (f) => f[Math.floor(Math.random() * f.length)];

const PRAISE_LINES = [
  'إيدك تتلف في حرير',
  'إيه الحلاوة دي',
  'عزوز فخور بيك',
  'نعناعة بتسقفلك',
  'يا سلام عليك',
  'كده الشغل',
];

function SlingGame() {
  const stageRef = useRef(null),
    canvasRef = useRef(null),
    requestDraw = useRef(() => {}),
    [score, setScore] = useState(0),
    [shotsLeft, setShotsLeft] = useState(10),
    [shotsTotal, setShotsTotal] = useState(10),
    [level, setLevel] = useState(1),
    [message, setMessage] = useState('اسحب الطاقية لورا من عند النبلة وسيبها'),
    [bestLevel, saveBestLevel] = useBestScore('bk-sling-levels'),
    gameRef = useRef({
      W: 800,
      H: 520,
      ground: 456,
      mobile: false,
      responsiveShots: false,
      zoom: 1,
      pots: [],
      boxes: [],
      bits: [],
      cap: {
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        a: 0,
        fly: false,
        t: 0,
        bounced: 0,
        elapsed: 0,
      },
      aim: null,
      contacts: new Set(),
      score: 0,
      shots: 10,
      lv: 1,
      busy: false,
      visible: false,
    }),
    getSlingAnchor = () => {
      const game = gameRef.current;
      return {
        x: game.W * (game.responsiveShots ? 0.82 : 0.84),
        y: game.ground - 92,
      };
    },
    clampPull = (anchor, dx, dy) => {
      const game = gameRef.current;
      return {
        x: game.mobile
          ? anchor.x + dx
          : Math.min(anchor.x + dx, game.W - CAP_RADIUS),
        y: Math.min(anchor.y + dy, game.ground - CAP_RADIUS - 4),
      };
    },
    isNarrow = () => gameRef.current.W < 700,
    getMaxPull = () => {
      const game = gameRef.current;
      return isNarrow() ? Math.min(MAX_PULL, game.W * 0.3) : MAX_PULL;
    },
    getLaunchFactor = () => {
      const game = gameRef.current;
      return isNarrow()
        ? Math.sqrt(GRAVITY * game.W * 1.15) / getMaxPull()
        : (game.W * 1.05 + 400) / MAX_PULL;
    },
    getLaunchState = (anchor, dx, dy) => {
      const factor = getLaunchFactor();
      return {
        ...clampPull(anchor, dx, dy),
        vx: -dx * factor,
        vy: -dy * factor,
        a: 0,
        t: 0,
      };
    },
    startLevel = (levelNumber) => {
      const game = gameRef.current,
        built = buildLevel(game.W, game.H, levelNumber, game.ground);
      ((game.pots = built.pots),
        (game.boxes = built.boxes),
        (game.bits = []),
        (game.lv = levelNumber),
        (game.shots = built.shots),
        (game.busy = false),
        setLevel(levelNumber),
        setShotsLeft(built.shots),
        setShotsTotal(built.shots),
        resetCap());
    },
    resetCap = () => {
      const game = gameRef.current;
      (Object.assign(game.cap, {
        ...getSlingAnchor(),
        vx: 0,
        vy: 0,
        a: 0,
        fly: false,
        t: 0,
        bounced: 0,
        elapsed: 0,
      }),
        (game.aim = null),
        game.contacts.clear(),
        (game.busy = false),
        requestDraw.current());
    };
  useEffect(() => {
    const canvas = canvasRef.current,
      stage = stageRef.current,
      ctx = canvas.getContext('2d');
    if (!ctx) return;
    const mobileQuery = matchMedia(MOBILE_QUERY),
      responsiveQuery = matchMedia(RESPONSIVE_QUERY);
    let viewLeft = 0,
      viewTop = 0,
      viewWidth = 0,
      viewHeight = 0;
    const measure = () => {
      const game = gameRef.current;
      ((game.mobile = mobileQuery.matches),
        (game.responsiveShots = responsiveQuery.matches));
      const labelHeight =
        (game.responsiveShots &&
          parseFloat(getComputedStyle(stage, '::after').height)) ||
        64;
      ((game.zoom = game.responsiveShots
        ? Math.min(
            0.69,
            stage.clientWidth / REFERENCE_WIDTH,
            Math.max(0.22, (stage.clientHeight - labelHeight - 52) / 240),
          )
        : 1),
        (game.W = stage.clientWidth / game.zoom),
        (game.H = stage.clientHeight / game.zoom),
        (game.ground = (stage.clientHeight - labelHeight) / game.zoom));
      const dpr = Math.min(1.5, devicePixelRatio),
        offsetLeft = game.mobile ? canvas.offsetLeft : 0,
        offsetTop = game.mobile ? canvas.offsetTop : 0;
      ((canvas.width =
        (game.mobile ? canvas.clientWidth : stage.clientWidth) * dpr),
        (canvas.height =
          (game.mobile ? canvas.clientHeight : stage.clientHeight) * dpr),
        ctx.setTransform(
          dpr * game.zoom,
          0,
          0,
          dpr * game.zoom,
          -offsetLeft * dpr,
          -offsetTop * dpr,
        ),
        (viewLeft = offsetLeft / game.zoom),
        (viewTop = offsetTop / game.zoom),
        (viewWidth = canvas.width / (dpr * game.zoom)),
        (viewHeight = canvas.height / (dpr * game.zoom)));
    };
    let rafId = 0,
      lastTime = 0,
      timerId = 0;
    const requestFrame = () => {
        rafId ||
          !gameRef.current.visible ||
          ((lastTime = performance.now()),
          (rafId = requestAnimationFrame(frame)));
      },
      onResize = () => {
        const game = gameRef.current,
          { W: oldWidth, H: oldHeight, ground: oldGround } = game;
        if (
          (measure(),
          game.W !== oldWidth ||
            game.H !== oldHeight ||
            game.ground !== oldGround)
        ) {
          const Y = buildLevel(game.W, game.H, game.lv, game.ground);
          ((game.boxes = Y.boxes),
            game.pots.forEach((pot, potIndex) => {
              ((pot.x = Y.pots[potIndex].x),
                (pot.y = pot.fall
                  ? pot.y + game.ground - oldGround
                  : Y.pots[potIndex].y));
            }),
            (game.aim = null),
            (game.bits = []),
            game.cap.fly || game.busy
              ? ((game.cap.x *= game.W / oldWidth),
                (game.cap.y += game.ground - oldGround))
              : Object.assign(game.cap, getSlingAnchor()));
        }
        requestFrame();
      },
      endShot = () => {
        const game = gameRef.current;
        game.busy ||
          ((game.busy = true),
          (timerId = window.setTimeout(() => {
            const potsAlive = game.pots.filter((Mt) => Mt.alive).length;
            potsAlive === 0
              ? ((game.score += game.shots * 200),
                setScore(game.score),
                setMessage(
                  `${pickRandom(PRAISE_LINES)}! يلا على المرحلة ${toArabicDigits(game.lv + 1)}`,
                ),
                saveBestLevel(game.lv),
                (timerId = window.setTimeout(
                  () => startLevel(game.lv + 1),
                  900,
                )))
              : game.shots <= 0
                ? (setMessage(
                    `فاضل ${toArabicDigits(potsAlive)} ${potsAlive === 1 ? 'قلة' : 'قلل'}. نعيد المرحلة ${toArabicDigits(game.lv)}`,
                  ),
                  (timerId = window.setTimeout(
                    () => startLevel(game.lv),
                    1100,
                  )))
                : (setMessage(
                    `فاضل ${toArabicDigits(potsAlive)}، ومعاك ${toArabicDigits(game.shots)}`,
                  ),
                  resetCap());
          }, 650)));
      },
      hitPot = (pot) => {
        const game = gameRef.current;
        if (((pot.hp -= 1), pot.hp > 0)) {
          ((game.score += 50), setScore(game.score));
          return;
        }
        ((pot.alive = false), (pot.fall = false));
        for (let Mt = 0; Mt < 9; Mt++)
          game.bits.push({
            x: pot.x,
            y: pot.y,
            vx: (Math.random() - 0.5) * 420,
            vy: -Math.random() * 420,
            r: 3 + Math.random() * 5,
            c: pot.glazed ? '#2f5fa7' : '#b5652f',
            life: 1,
          });
        ((game.score += pot.glazed ? 150 : 100), setScore(game.score));
      },
      frame = (now) => {
        rafId = 0;
        const game = gameRef.current,
          dt = Math.min(0.033, (now - lastTime) / 1e3);
        if (((lastTime = now), !game.visible)) return;
        const { W: width, H: height, ground: ground, cap: cap } = game;
        for (const lt of game.pots)
          lt.alive &&
            (!lt.fall &&
              lt.sup >= 0 &&
              !game.pots[lt.sup].alive &&
              ((lt.fall = true), (lt.vy = 0)),
            lt.fall &&
              ((lt.vy += GRAVITY * dt),
              (lt.y += lt.vy * dt),
              lt.y >= ground - lt.r &&
                ((lt.y = ground - lt.r), (lt.hp = 1), hitPot(lt))));
        if (cap.fly && game.responsiveShots)
          for (cap.elapsed += dt; cap.fly && cap.elapsed >= PHYSICS_STEP;) {
            cap.elapsed -= PHYSICS_STEP;
            const lt = stepCapPhysics(cap, game, game.contacts);
            lt &&
              (lt.kind === 'pot'
                ? (game.contacts.add(lt.pot),
                  hitPot(lt.pot),
                  (cap.vx *= 0.72),
                  (cap.vy *= 0.72),
                  lt.pot.alive && (cap.vx *= -0.4))
                : lt.kind === 'barrier'
                  ? bounceOffBox(cap, lt.box) && ((cap.fly = false), endShot())
                  : lt.kind === 'ground' && !cap.bounced && cap.vy > 220
                    ? ((cap.y = ground - CAP_RADIUS * 0.4),
                      (cap.vy *= -0.35),
                      (cap.vx *= 0.6),
                      (cap.bounced = 1))
                    : ((cap.fly = false), endShot()));
          }
        else if (cap.fly) {
          const lt = cap.y;
          ((cap.vy += GRAVITY * dt),
            (cap.x += cap.vx * dt),
            (cap.y += cap.vy * dt),
            (cap.a -= (cap.vx / CAP_RADIUS) * dt * 0.6),
            (cap.t += dt),
            !game.mobile &&
              width < 700 &&
              (cap.x < CAP_RADIUS &&
                ((cap.x = CAP_RADIUS), (cap.vx = Math.abs(cap.vx) * 0.5)),
              cap.x > width - CAP_RADIUS &&
                ((cap.x = width - CAP_RADIUS),
                (cap.vx = -Math.abs(cap.vx) * 0.5)),
              cap.y < CAP_RADIUS &&
                ((cap.y = CAP_RADIUS), (cap.vy = Math.abs(cap.vy) * 0.4))));
          for (const Kt of game.boxes)
            cap.x + CAP_RADIUS > Kt.x &&
              cap.x - CAP_RADIUS < Kt.x + Kt.w &&
              cap.y + CAP_RADIUS > Kt.y &&
              cap.y - CAP_RADIUS < Kt.y + Kt.h &&
              (lt + CAP_RADIUS <= Kt.y + 4
                ? ((cap.y = Kt.y - CAP_RADIUS),
                  (cap.vy = Math.abs(cap.vy) > 160 ? cap.vy * -0.3 : 0),
                  (cap.vx *= 0.6),
                  Math.abs(cap.vx) < 60 &&
                    cap.vy === 0 &&
                    ((cap.fly = false), endShot()))
                : ((cap.vx *= Kt.stone ? -0.25 : -0.45),
                  (cap.x += cap.vx > 0 ? 6 : -6)));
          for (const Kt of game.pots) {
            if (
              !Kt.alive ||
              Math.hypot(cap.x - Kt.x, cap.y - Kt.y) >= Kt.r + CAP_RADIUS * 0.8
            ) {
              game.contacts.delete(Kt);
              continue;
            }
            game.contacts.has(Kt) ||
              (game.contacts.add(Kt),
              hitPot(Kt),
              (cap.vx *= 0.72),
              (cap.vy *= 0.72),
              Kt.alive && (cap.vx *= -0.4));
          }
          (cap.y > ground - CAP_RADIUS * 0.4 &&
            cap.vy > 0 &&
            ((cap.y = ground - CAP_RADIUS * 0.4),
            !cap.bounced && Math.abs(cap.vy) > 220
              ? ((cap.vy *= -0.35), (cap.vx *= 0.6), (cap.bounced = 1))
              : ((cap.fly = false), endShot())),
            cap.fly &&
              (cap.x < -80 || cap.x > width + 80 || cap.t > 3.5) &&
              ((cap.fly = false), endShot()));
        }
        for (const lt of game.bits)
          ((lt.vy += GRAVITY * dt),
            (lt.x += lt.vx * dt),
            (lt.y += lt.vy * dt),
            (lt.life -= dt * 1.1));
        ((game.bits = game.bits.filter((lt) => lt.life > 0)),
          game.mobile
            ? (ctx.clearRect(viewLeft, viewTop, viewWidth, viewHeight),
              ctx.save(),
              ctx.beginPath(),
              ctx.roundRect(0, 0, width, height, 28 / game.zoom),
              ctx.clip())
            : ctx.clearRect(0, 0, width, height),
          (ctx.fillStyle = '#f1e4c8'),
          ctx.beginPath(),
          ctx.moveTo(0, ground - 40));
        for (let lt = 0; lt <= 8; lt++)
          ctx.quadraticCurveTo(
            (lt * width) / 8 - width / 16,
            ground - 90 - (lt % 2) * 30,
            (lt * width) / 8,
            ground - 40,
          );
        (ctx.lineTo(width, ground), ctx.lineTo(0, ground), ctx.fill());
        for (const lt of game.boxes)
          lt.stone
            ? ((ctx.fillStyle = '#8d8a86'),
              ctx.fillRect(lt.x, lt.y, lt.w, lt.h),
              (ctx.fillStyle = 'rgba(255,255,255,.18)'),
              ctx.fillRect(lt.x + 3, lt.y + 4, 4, lt.h - 8))
            : ((ctx.fillStyle = '#8a5a36'),
              ctx.fillRect(lt.x, lt.y, lt.w, lt.h),
              (ctx.fillStyle = '#6b4321'),
              ctx.fillRect(lt.x, lt.y + lt.h - 3, lt.w, 3));
        game.pots.forEach((lt, Kt) => lt.alive && drawPot(ctx, lt, Kt));
        for (const lt of game.bits)
          ((ctx.globalAlpha = Math.max(0, lt.life)),
            (ctx.fillStyle = lt.c),
            ctx.beginPath(),
            ctx.moveTo(lt.x, lt.y - lt.r),
            ctx.lineTo(lt.x + lt.r, lt.y + lt.r),
            ctx.lineTo(lt.x - lt.r, lt.y + lt.r),
            ctx.fill());
        ((ctx.globalAlpha = 1), game.mobile && ctx.restore());
        const anchor = getSlingAnchor(),
          capPos = game.aim
            ? clampPull(anchor, game.aim.dx, game.aim.dy)
            : !cap.fly && !game.busy
              ? {
                  x: cap.x,
                  y: cap.y,
                }
              : anchor;
        ((ctx.strokeStyle = '#4a2c17'),
          (ctx.lineWidth = 6),
          (ctx.lineCap = 'round'),
          ctx.beginPath(),
          ctx.moveTo(anchor.x + 14, anchor.y - 6),
          ctx.lineTo(capPos.x, capPos.y),
          ctx.stroke(),
          (ctx.fillStyle = '#8a5a36'),
          ctx.beginPath(),
          ctx.moveTo(anchor.x - 8, ground),
          ctx.lineTo(anchor.x + 8, ground),
          ctx.lineTo(anchor.x + 6, anchor.y + 34),
          ctx.lineTo(anchor.x + 22, anchor.y - 8),
          ctx.lineTo(anchor.x + 12, anchor.y - 12),
          ctx.lineTo(anchor.x, anchor.y + 20),
          ctx.lineTo(anchor.x - 12, anchor.y - 12),
          ctx.lineTo(anchor.x - 22, anchor.y - 8),
          ctx.lineTo(anchor.x - 6, anchor.y + 34),
          ctx.fill());
        for (let lt = 0; lt < 4; lt++)
          ((ctx.fillStyle = lt % 2 ? '#2f5fa7' : '#feab00'),
            ctx.beginPath(),
            ctx.moveTo(anchor.x - 7, anchor.y + 60 + lt * 10),
            ctx.lineTo(anchor.x, anchor.y + 52 + lt * 10),
            ctx.lineTo(anchor.x + 7, anchor.y + 60 + lt * 10),
            ctx.fill());
        if (
          (!cap.fly && !game.busy
            ? drawCap(ctx, capPos.x, capPos.y, 0)
            : (cap.fly || game.busy) && drawCap(ctx, cap.x, cap.y, cap.a),
          (ctx.strokeStyle = '#4a2c17'),
          (ctx.lineWidth = 6),
          ctx.beginPath(),
          ctx.moveTo(anchor.x - 14, anchor.y - 6),
          ctx.lineTo(capPos.x, capPos.y),
          ctx.stroke(),
          game.aim && game.responsiveShots)
        )
          drawTrajectory(
            ctx,
            getLaunchState(anchor, game.aim.dx, game.aim.dy),
            game,
          );
        else if (game.aim) {
          const lt = getLaunchFactor();
          let { x: Kt, y: fn } = capPos;
          const xe = -game.aim.dx * lt;
          let xn = -game.aim.dy * lt;
          for (let ne = 0; ne < 10; ne++) {
            for (let hn = 0; hn < 3; hn++)
              ((xn += GRAVITY * 0.016), (Kt += xe * 0.016), (fn += xn * 0.016));
            ((ctx.fillStyle = `rgba(27,21,17,${0.5 - ne * 0.04})`),
              ctx.beginPath(),
              ctx.arc(Kt, fn, 5 - ne * 0.3, 0, Math.PI * 2),
              ctx.fill());
          }
        }
        (cap.fly ||
          game.bits.length ||
          game.pots.some(
            (lt) =>
              lt.alive &&
              (lt.fall || (lt.sup >= 0 && !game.pots[lt.sup].alive)),
          )) &&
          (rafId = requestAnimationFrame(frame));
      };
    ((requestDraw.current = requestFrame), measure(), startLevel(1));
    const resizeObserver = new ResizeObserver(onResize);
    (resizeObserver.observe(stage),
      mobileQuery.addEventListener('change', onResize),
      responsiveQuery.addEventListener('change', onResize));
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      ((gameRef.current.visible = entry.isIntersecting),
        entry.isIntersecting
          ? requestFrame()
          : (cancelAnimationFrame(rafId), (rafId = 0)));
    });
    return (
      visibilityObserver.observe(stage),
      () => {
        (cancelAnimationFrame(rafId),
          clearTimeout(timerId),
          resizeObserver.disconnect(),
          visibilityObserver.disconnect(),
          mobileQuery.removeEventListener('change', onResize),
          responsiveQuery.removeEventListener('change', onResize),
          (gameRef.current.visible = false),
          (requestDraw.current = () => {}));
      }
    );
  }, []);
  const pointerPosition = (event) => {
      const rect = stageRef.current.getBoundingClientRect(),
        zoom = gameRef.current.zoom;
      return {
        x: (event.clientX - rect.left) / zoom,
        y: (event.clientY - rect.top) / zoom,
      };
    },
    onPointerDown = (event) => {
      const game = gameRef.current;
      if (
        !event.isPrimary ||
        event.button !== 0 ||
        game.aim ||
        game.cap.fly ||
        game.busy ||
        game.shots <= 0
      )
        return;
      const point = pointerPosition(event),
        anchor = getSlingAnchor();
      Math.hypot(point.x - anchor.x, point.y - anchor.y) > 170 ||
        ((game.aim = {
          pointer: event.pointerId,
          dx: 0,
          dy: 0,
        }),
        event.currentTarget.setPointerCapture(event.pointerId),
        requestDraw.current());
    },
    onPointerMove = (event) => {
      var Ht;
      const game = gameRef.current;
      if (
        ((Ht = game.aim) == null ? undefined : Ht.pointer) !== event.pointerId
      )
        return;
      const point = pointerPosition(event),
        anchor = getSlingAnchor();
      let dx = point.x - anchor.x,
        dy = point.y - anchor.y;
      const pullLength = Math.hypot(dx, dy),
        maxPull = getMaxPull();
      (pullLength > maxPull &&
        ((dx = (dx / pullLength) * maxPull),
        (dy = (dy / pullLength) * maxPull)),
        (game.aim.dx = dx),
        (game.aim.dy = dy),
        requestDraw.current());
    },
    onPointerUp = (event) => {
      var I;
      const game = gameRef.current;
      if (((I = game.aim) == null ? undefined : I.pointer) !== event.pointerId)
        return;
      const { dx: dx, dy: dy } = game.aim;
      ((game.aim = null),
        requestDraw.current(),
        !(Math.hypot(dx, dy) < 18) &&
          ((game.shots -= 1),
          setShotsLeft(game.shots),
          Object.assign(game.cap, {
            ...getLaunchState(getSlingAnchor(), dx, dy),
            fly: true,
            bounced: 0,
            elapsed: 0,
          })));
    },
    onPointerCancel = (event) => {
      var aim;
      const game = gameRef.current;
      ((aim = game.aim) == null ? undefined : aim.pointer) ===
        event.pointerId && ((game.aim = null), requestDraw.current());
    };
  return (
    <div className="sl__wrap">
      <div
        ref={stageRef}
        className="kt__stage sl"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onLostPointerCapture={onPointerCancel}
        role="application"
        aria-label="لعبة النبلة والقلل"
      >
        <canvas ref={canvasRef} className="kt__2d" aria-hidden="true" />
        <div
          className="tz__lives"
          aria-label={`باقي ${toArabicDigits(shotsLeft)} طواقي`}
        >
          {Array.from(
            {
              length: shotsTotal,
            },
            (tt, et) => (
              <svg
                key={et}
                viewBox="0 0 40 26"
                data-on={et < shotsLeft}
                className="sl__cap"
              >
                <path d="M2 22 C 4 6, 36 6, 38 22 Z" />
                <path d="M8 17 L14 10 L20 17 L26 10 L32 17" />
              </svg>
            ),
          )}
        </div>
        <span className="sl__lv serif">
          {'المرحلة '}
          {toArabicDigits(level)}
        </span>
      </div>
      <ScoreTally
        n={score}
        unit="نقطة"
        best={bestLevel}
        fill={Math.round((shotsLeft / shotsTotal) * 5)}
        say={message}
        round={`أعلى مرحلة ${toArabicDigits(bestLevel)}`}
      />
    </div>
  );
}

const GameSection = () => (
  <section className="kt kt--fit" aria-label="لعبة: النبلة والقلل">
    <div className="wrap kt__fit">
      <div className="kt__head kt__head--tight">
        <h2 className="h2">النبلة والقلل</h2>
        <p className="lede">
          شدّ طاقية عزوز في النبلة وسيبها، واكسر كل القلل. القلل الزرقا عايزة
          خبطتين، والحجارة بتصد.
        </p>
      </div>
      <SlingGame />
    </div>
  </section>
);

export const GAME_VARIANTS = [GameSection];
